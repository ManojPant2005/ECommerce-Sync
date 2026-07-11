import { useState } from "react";
import { useListCarousel, useCreateCarouselSlide, useUpdateCarouselSlide, useDeleteCarouselSlide, getListCarouselQueryKey } from "@workspace/api-client-react";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Trash2 } from "lucide-react";

const slideSchema = z.object({
  title: z.string().min(2, "Title is required"),
  subtitle: z.string().optional().nullable(),
  imageUrl: z.string().url("Must be a valid URL"),
  linkUrl: z.string().optional().nullable(),
  sortOrder: z.coerce.number().int(),
  isActive: z.boolean().default(true),
});

type SlideFormValues = z.infer<typeof slideSchema>;

export function Carousel() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: slides, isLoading } = useListCarousel();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<SlideFormValues>({
    resolver: zodResolver(slideSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      imageUrl: "",
      linkUrl: "",
      sortOrder: 0,
      isActive: true,
    },
  });

  const createMutation = useCreateCarouselSlide({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCarouselQueryKey() });
        setIsDialogOpen(false);
        form.reset();
        toast({ title: "Slide created" });
      }
    }
  });

  const updateMutation = useUpdateCarouselSlide({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCarouselQueryKey() });
        setIsDialogOpen(false);
        form.reset();
        setEditingId(null);
        toast({ title: "Slide updated" });
      }
    }
  });

  const deleteMutation = useDeleteCarouselSlide({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCarouselQueryKey() });
        toast({ title: "Slide deleted" });
      }
    }
  });

  const onSubmit = (values: SlideFormValues) => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: values });
    } else {
      createMutation.mutate({ data: values });
    }
  };

  const handleEdit = (slide: any) => {
    setEditingId(slide.id);
    form.reset({
      title: slide.title,
      subtitle: slide.subtitle || "",
      imageUrl: slide.imageUrl,
      linkUrl: slide.linkUrl || "",
      sortOrder: slide.sortOrder,
      isActive: slide.isActive,
    });
    setIsDialogOpen(true);
  };

  const openNewDialog = () => {
    setEditingId(null);
    form.reset({
      title: "",
      subtitle: "",
      imageUrl: "",
      linkUrl: "",
      sortOrder: (slides?.length || 0) * 10,
      isActive: true,
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Hero Carousel</h1>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog}>
              <Plus className="mr-2 h-4 w-4" /> Add Slide
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Slide" : "Create Slide"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="subtitle" render={({ field }) => (
                  <FormItem><FormLabel>Subtitle (Optional)</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem><FormLabel>Image URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="linkUrl" render={({ field }) => (
                  <FormItem><FormLabel>Link URL (Optional)</FormLabel><FormControl><Input placeholder="/shop" {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                )} />
                
                <div className="grid grid-cols-2 gap-4">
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
                    Save Slide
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
                <TableHead className="w-24">Order</TableHead>
                <TableHead className="w-32">Image</TableHead>
                <TableHead>Content</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slides?.sort((a, b) => a.sortOrder - b.sortOrder).map((slide) => (
                <TableRow key={slide.id}>
                  <TableCell>{slide.sortOrder}</TableCell>
                  <TableCell>
                    <div className="h-16 w-24 bg-muted rounded overflow-hidden">
                      <img src={slide.imageUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{slide.title}</div>
                    <div className="text-sm text-muted-foreground">{slide.subtitle}</div>
                    {slide.linkUrl && <div className="text-xs text-primary mt-1">Links to: {slide.linkUrl}</div>}
                  </TableCell>
                  <TableCell>
                    {slide.isActive ? (
                      <Badge className="bg-green-500/10 text-green-600 border-transparent hover:bg-green-500/20">Active</Badge>
                    ) : (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(slide)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => {
                      if(confirm("Delete this slide?")) deleteMutation.mutate({id: slide.id})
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
