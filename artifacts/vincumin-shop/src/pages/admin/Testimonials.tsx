import { useState } from "react";
import { useListTestimonials, useCreateTestimonial, useUpdateTestimonial, useDeleteTestimonial, getListTestimonialsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Trash2, Star } from "lucide-react";

const testimonialSchema = z.object({
  authorName: z.string().min(2, "Name is required"),
  authorTitle: z.string().optional().nullable(),
  authorImage: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  content: z.string().min(10, "Content must be at least 10 characters"),
  rating: z.coerce.number().int().min(1).max(5),
  sortOrder: z.coerce.number().int(),
  isActive: z.boolean().default(true),
});

type FormValues = z.infer<typeof testimonialSchema>;

export function Testimonials() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: testimonials, isLoading } = useListTestimonials();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: {
      authorName: "",
      authorTitle: "",
      authorImage: "",
      content: "",
      rating: 5,
      sortOrder: 0,
      isActive: true,
    },
  });

  const createMutation = useCreateTestimonial({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTestimonialsQueryKey() });
        setIsDialogOpen(false);
        form.reset();
        toast({ title: "Testimonial created" });
      }
    }
  });

  const updateMutation = useUpdateTestimonial({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTestimonialsQueryKey() });
        setIsDialogOpen(false);
        form.reset();
        setEditingId(null);
        toast({ title: "Testimonial updated" });
      }
    }
  });

  const deleteMutation = useDeleteTestimonial({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTestimonialsQueryKey() });
        toast({ title: "Testimonial deleted" });
      }
    }
  });

  const onSubmit = (values: FormValues) => {
    const data = {
      ...values,
      authorTitle: values.authorTitle || null,
      authorImage: values.authorImage || null,
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      createMutation.mutate({ data });
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    form.reset({
      authorName: item.authorName,
      authorTitle: item.authorTitle || "",
      authorImage: item.authorImage || "",
      content: item.content,
      rating: item.rating,
      sortOrder: item.sortOrder || 0,
      isActive: item.isActive,
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Testimonials</h1>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingId(null);
              form.reset({ authorName: "", authorTitle: "", authorImage: "", content: "", rating: 5, sortOrder: 0, isActive: true });
            }}>
              <Plus className="mr-2 h-4 w-4" /> Add Testimonial
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Testimonial" : "Create Testimonial"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="authorName" render={({ field }) => (
                    <FormItem><FormLabel>Author Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="authorTitle" render={({ field }) => (
                    <FormItem><FormLabel>Title / Location</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                
                <FormField control={form.control} name="authorImage" render={({ field }) => (
                  <FormItem><FormLabel>Author Image URL</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                )} />
                
                <FormField control={form.control} name="content" render={({ field }) => (
                  <FormItem><FormLabel>Review Content</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                )} />

                <div className="grid grid-cols-3 gap-4">
                  <FormField control={form.control} name="rating" render={({ field }) => (
                    <FormItem><FormLabel>Rating (1-5)</FormLabel><FormControl><Input type="number" min="1" max="5" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="sortOrder" render={({ field }) => (
                    <FormItem><FormLabel>Sort Order</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="isActive" render={({ field }) => (
                    <FormItem className="flex items-center gap-2 pt-8">
                      <FormControl><input type="checkbox" checked={field.value} onChange={field.onChange} className="h-4 w-4" /></FormControl>
                      <FormLabel className="cursor-pointer mb-0">Active</FormLabel>
                    </FormItem>
                  )} />
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    Save Testimonial
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card rounded-md border shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Author</TableHead>
                <TableHead>Content</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {testimonials?.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {t.authorImage ? (
                        <img src={t.authorImage} alt="" className="h-10 w-10 rounded-full object-cover bg-muted" />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-serif text-lg">{t.authorName.charAt(0)}</div>
                      )}
                      <div>
                        <div className="font-medium">{t.authorName}</div>
                        <div className="text-xs text-muted-foreground">{t.authorTitle}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm max-w-md line-clamp-2 italic">"{t.content}"</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < t.rating ? 'fill-current' : 'text-muted fill-muted'}`} />
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    {t.isActive ? (
                      <Badge className="bg-green-500/10 text-green-600 border-transparent hover:bg-green-500/20">Active</Badge>
                    ) : (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(t)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => {
                      if(confirm("Delete this?")) deleteMutation.mutate({id: t.id})
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
