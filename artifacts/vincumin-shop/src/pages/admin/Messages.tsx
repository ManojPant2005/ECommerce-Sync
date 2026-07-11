import { useListContactMessages, useMarkMessageRead, getListContactMessagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Check, MailOpen, Mail } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function Messages() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  
  const { data: messages, isLoading } = useListContactMessages(
    { unreadOnly: unreadOnly ? true : undefined }
  );

  const markReadMutation = useMarkMessageRead({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListContactMessagesQueryKey() });
      }
    }
  });

  const handleMarkRead = (id: number, isRead: boolean) => {
    markReadMutation.mutate({ id, data: { isRead } });
  };

  const handleViewMessage = (msg: any) => {
    setSelectedMessage(msg);
    if (!msg.isRead) {
      handleMarkRead(msg.id, true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
        
        <Button 
          variant={unreadOnly ? "default" : "outline"} 
          onClick={() => setUnreadOnly(!unreadOnly)}
        >
          {unreadOnly ? "Showing Unread" : "Show Unread Only"}
        </Button>
      </div>

      <Dialog open={!!selectedMessage} onOpenChange={(open) => !open && setSelectedMessage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex justify-between items-start pr-4">
              <span>{selectedMessage?.subject || "No Subject"}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-between text-sm pb-4 border-b">
              <div>
                <p className="font-medium">{selectedMessage?.name}</p>
                <p className="text-muted-foreground">{selectedMessage?.email}</p>
              </div>
              <div className="text-right text-muted-foreground">
                {selectedMessage && new Date(selectedMessage.createdAt).toLocaleString()}
              </div>
            </div>
            <div className="whitespace-pre-wrap text-sm leading-relaxed min-h-[150px]">
              {selectedMessage?.message}
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={() => setSelectedMessage(null)}>Close</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="bg-card rounded-md border shadow-sm">
        {isLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Sender</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages?.map((msg) => (
                <TableRow key={msg.id} className={!msg.isRead ? "bg-muted/30 font-medium" : ""}>
                  <TableCell>
                    {msg.isRead ? (
                      <MailOpen className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Mail className="h-4 w-4 text-primary" />
                    )}
                  </TableCell>
                  <TableCell>
                    <div>{msg.name}</div>
                    <div className="text-xs text-muted-foreground font-normal">{msg.email}</div>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {msg.subject || "(No subject)"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm font-normal">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="sm" onClick={() => handleViewMessage(msg)}>
                      View
                    </Button>
                    {!msg.isRead && (
                      <Button variant="ghost" size="icon" onClick={() => handleMarkRead(msg.id, true)} title="Mark as read">
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {messages?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    {unreadOnly ? "No unread messages." : "No messages found."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
