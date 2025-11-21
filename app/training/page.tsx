"use client";

import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
} from "@tanstack/react-query";
import axios from "axios";
import { getColumns, Training } from "./columns";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { Toaster, toast } from "sonner";

const queryClient = new QueryClient();

const formSchema = z.object({
  training_name: z.string().min(2, {
    message: "Training name must be at least 2 characters.",
  }),
  institution_name: z.string().min(2, {
    message: "Institution name must be at least 2 characters.",
  }),
  year_of_completion: z.string().min(4, {
    message: "Year must be 4 characters.",
  }),
  country_id: z.string({
    required_error: "Please select a country.",
  }).min(1, "Please select a country."),
  note: z.string().optional(),
});

type Country = {
  id: string;
  name: string;
};

// NEW: Form Component
function TrainingForm({
  training,
  countries,
  onSubmit,
  isPending,
}: {
  training: Training | null;
  countries: Country[] | undefined;
  onSubmit: (values: z.infer<typeof formSchema>) => void;
  isPending: boolean;
}) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      training_name: training?.training_name || "",
      institution_name: training?.institution_name || "",
      year_of_completion: training?.year_of_completion || "",
      country_id: training?.country.id || "",
      note: training?.note || "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="training_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Training Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. MERN Stack" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="institution_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Institution Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Broadway" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="year_of_completion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Year of Completion</FormLabel>
              <FormControl>
                <Input placeholder="e.g. 2020" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="country_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Country</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a country" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {countries?.map((country) => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Note</FormLabel>
              <FormControl>
                <Input placeholder="Optional note" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter>
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "Submitting..."
              : training
              ? "Update Training"
              : "Add Training"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

function TrainingPageContent() {
  const [open, setOpen] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(
    null
  );
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    data: trainings,
    error,
    isLoading,
  } = useQuery<Training[]>({
    queryKey: ["trainings"],
    queryFn: async () => {
      const staffId = "019a340a-0be0-737a-bdde-12c86827cdbd";
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const bearerToken = process.env.NEXT_PUBLIC_BEARER_TOKEN;
      const response = await axios.get(
        `${apiUrl}/organization/staff/${staffId}/trainings`,
        {
          headers: {
            Authorization: `Bearer ${bearerToken}`,
          },
        }
      );
      return response.data.data;
    },
  });

  const { data: countries } = useQuery<Country[]>({
    queryKey: ["countries"],
    queryFn: async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const bearerToken = process.env.NEXT_PUBLIC_BEARER_TOKEN;
      const response = await axios.get(`${apiUrl}/organization/countries`, {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
        },
      });
      return response.data.data.countries;
    },
  });

  const mutation = useMutation({
    mutationFn: (newTraining: z.infer<typeof formSchema>) => {
      const staffId = "019a340a-0be0-737a-bdde-12c86827cdbd";
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const bearerToken = process.env.NEXT_PUBLIC_BEARER_TOKEN;
      const url = selectedTraining
        ? `${apiUrl}/organization/staff/${staffId}/trainings/${selectedTraining.id}`
        : `${apiUrl}/organization/staff/${staffId}/trainings`;

      const formData = new FormData();
      if (selectedTraining) {
        formData.append("_method", "PUT");
      }
      Object.entries(newTraining).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });

      return axios.post(url, formData, {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainings"] });
      toast.success(
        `Training ${selectedTraining ? "updated" : "added"} successfully!`
      );
      setOpen(false);
    },
    onError: (error: any) => {
      toast.error(
        `Failed to ${selectedTraining ? "update" : "add"} training: ${
          error.response?.data?.message || error.message
        }`
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => {
      const staffId = "019a340a-0be0-737a-bdde-12c86827cdbd";
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const bearerToken = process.env.NEXT_PUBLIC_BEARER_TOKEN;
      return axios.delete(
        `${apiUrl}/organization/staff/${staffId}/trainings/${id}`,
        {
          headers: {
            Authorization: `Bearer ${bearerToken}`,
          },
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainings"] });
      toast.success("Training deleted successfully!");
    },
    onError: (error: any) => {
      toast.error(`Failed to delete training: ${error.response?.data?.message || error.message}`);
    },
  });

  const handleAddNew = () => {
    setSelectedTraining(null);
    setOpen(true);
  };

  const handleEdit = (training: Training) => {
    setSelectedTraining(training);
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setDeleteId(null);
    }
  };
  const columns = getColumns(handleEdit, handleDelete);

  function onSubmit(values: z.infer<typeof formSchema>) {
    mutation.mutate(values);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center text-red-500">
        <p>Error: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-20 font-sans dark:bg-black dark:text-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Staff Trainings</h1>
        <Button onClick={handleAddNew}>+ Add Training</Button>
      </div>
      <DataTable columns={columns} data={trainings || []} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {selectedTraining ? "Edit Training" : "Add Training"}
            </DialogTitle>
          </DialogHeader>
          <TrainingForm
            training={selectedTraining}
            countries={countries}
            onSubmit={onSubmit}
            isPending={mutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              training record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function Training() {
  return (
    <QueryClientProvider client={queryClient}>
      <TrainingPageContent />
      <Toaster />
    </QueryClientProvider>
  );
}