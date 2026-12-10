"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useDeleteRenderMutation } from "@/hooks/renders/useDeleteRender";
import { useParams, useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAccountQuery } from "@/hooks/accounts/useAccountQuery";

type DeleteRenderButtonProps = {
  accountId?: number;
  /** Where to navigate after a successful delete (e.g. account overview). */
  redirectHref?: string;
};

export default function DeleteRenderButton({
  accountId,
  redirectHref,
}: DeleteRenderButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const { renderID } = useParams();
  const accountIdStr =
    accountId !== undefined && accountId !== null ? String(accountId) : undefined;

  const { mutate: deleteRender, isPending } =
    useDeleteRenderMutation(accountIdStr);
  const { refetch } = useAccountQuery(accountIdStr ?? "");

  const handleDeleteRender = () => {
    if (!renderID) {
      console.error("Render ID is missing.");
      return;
    }

    deleteRender(renderID as string, {
      onSuccess: async () => {
        console.log(`Render ${renderID} deleted successfully.`);
        if (accountIdStr) {
          await refetch();
        }
        if (redirectHref) {
          router.push(redirectHref);
        } else {
          router.push("/dashboard/renders");
        }
      },
      onError: (error) => {
        console.error("Failed to delete render:", error);
      },
    });

    setIsDialogOpen(false); // Close the modal
  };

  return (
    <>
      <Button
        onClick={() => setIsDialogOpen(true)}
        variant="accent"
        disabled={isPending} // Disable button while deleting
      >
        {isPending ? "Deleting..." : "Delete Render"}
      </Button>

      {/* Confirmation Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p>
            Are you sure you want to delete this render? This action cannot be
            undone.
          </p>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteRender}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
