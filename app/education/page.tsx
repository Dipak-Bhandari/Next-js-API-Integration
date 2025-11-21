"use client";

import * as React from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
} from "@tanstack/react-query";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster, toast } from "sonner";

const queryClient = new QueryClient();

// Zod schema for form validation
const formSchema = z.object({
  degree_name: z.string().min(2, "Degree name is required."),
  institution_name: z.string().min(2, "Institution name is required."),
  year_of_graduation: z.string().length(4, "Year must be 4 digits."),
  university_board_name: z.string().min(2, "University/Board is required."),
  grade: z.string().min(1, "Grade is required."),
  grade_type: z.string().min(1, "Grade type is required."),
  country_id: z.string().min(1, "Please select a country."),
  faculty_id: z.string().min(1, "Please select a faculty."),
});

// API data types
type Country = { id: string; name: string };
type Faculty = { id: string; name: string };
export type Education = {
  id: string;
  degree_name: string;
  institution_name: string;
  year_of_graduation: string;
  university_board_name: string;
  grade: string;
  grade_type: string;
  country: { id: string; name: string };
  faculty: { id: string; name: string };
};

// API Functions
const staffId = "019a340a-0be0-737a-bdde-12c86827cdbd";
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const bearerToken = process.env.NEXT_PUBLIC_BEARER_TOKEN;
const authHeaders = { Authorization: `Bearer ${bearerToken}` };

const fetchEducations = async (): Promise<Education[]> => {
  const response = await axios.get(
    `${apiUrl}/organization/staff/${staffId}/educations`,
    { headers: authHeaders }
  );
  return response.data.data;
};

const fetchCountries = async (): Promise<Country[]> => {
  const response = await axios.get(`${apiUrl}/organization/countries`, {
    headers: authHeaders,
  });
  return response.data.data.countries;
};

const fetchFaculties = async (): Promise<Faculty[]> => {
  const response = await axios.get(`${apiUrl}/organization/faculties`, {
    headers: authHeaders,
  });
  return response.data.data.faculties;
};

const createEducation = (values: z.infer<typeof formSchema>) => {
  return axios.post(
    `${apiUrl}/organization/staff/${staffId}/educations`,
    values,
    { headers: authHeaders }
  );
};

const updateEducation = ({
  id,
  values,
}: {
  id: string;
  values: z.infer<typeof formSchema>;
}) => {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => formData.append(key, value));
  formData.append("_method", "PUT");

  return axios.post(
    `${apiUrl}/organization/staff/${staffId}/educations/${id}`,
    formData,
    { headers: authHeaders }
  );
};

const deleteEducation = (id: string) => {
  return axios.delete(
    `${apiUrl}/organization/staff/${staffId}/educations/${id}`,
    { headers: authHeaders }
  );
};

// Education Form Component
function EducationForm({
  education,
  countries,
  faculties,
  onSave,
  isSaving,
}: {
  education: Education | null;
  countries: Country[] | undefined;
  faculties: Faculty[] | undefined;
  onSave: (values: z.infer<typeof formSchema>) => void;
  isSaving: boolean;
}) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      degree_name: education?.degree_name || "",
      institution_name: education?.institution_name || "",
      year_of_graduation: education?.year_of_graduation || "",
      university_board_name: education?.university_board_name || "",
      grade: education?.grade || "",
      grade_type: education?.grade_type || "",
      country_id: education?.country.id || "",
      faculty_id: education?.faculty.id || "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSave)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="degree_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Degree</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Bachelor's" {...field} />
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
                <FormLabel>Institution</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., MIT" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="year_of_graduation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year of Graduation</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 2024" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="university_board_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>University/Board</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Harvard University" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="grade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grade</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 3.8" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="grade_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grade Type</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., GPA" {...field} />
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
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a country" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {countries?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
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
            name="faculty_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Faculty</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a faculty" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {faculties?.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

// Main Page Content Component
function EducationPageContent() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [selectedEducation, setSelectedEducation] =
    React.useState<Education | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  // Queries
  const {
    data: educations,
    error,
    isLoading,
  } = useQuery<Education[]>({
    queryKey: ["educations"],
    queryFn: fetchEducations,
  });
  const { data: countries } = useQuery<Country[]>({
    queryKey: ["countries"],
    queryFn: fetchCountries,
  });
  const { data: faculties } = useQuery<Faculty[]>({
    queryKey: ["faculties"],
    queryFn: fetchFaculties,
  });

  // Mutations
  const mutationOptions = {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["educations"] });
      setIsDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "An unexpected error occurred."
      );
    },
  };

  const createMutation = useMutation({
    mutationFn: createEducation,
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Education added successfully!");
      mutationOptions.onSuccess();
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateEducation,
    ...mutationOptions,
    onSuccess: () => {
      toast.success("Education updated successfully!");
      mutationOptions.onSuccess();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEducation,
    onSuccess: () => {
      toast.success("Education deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["educations"] });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Failed to delete education."
      );
    },
  });

  // Simplified handlers
  const handleAddNew = () => {
    setSelectedEducation(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (education: Education) => {
    setSelectedEducation(education);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => setDeleteId(id);
  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setDeleteId(null);
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (selectedEducation) {
      updateMutation.mutate({ id: selectedEducation.id, values });
    } else {
      createMutation.mutate(values);
    }
  };

  // Columns definition
  const columns: ColumnDef<Education>[] = [
    { accessorKey: "degree_name", header: "Degree" },
    { accessorKey: "institution_name", header: "Institution" },
    {accessorKey: "university_board_name", header: "University/Board" },
    { accessorKey: "year_of_graduation", header: "Year" },
    { accessorKey: "country.name", header: "Country" },
    { accessorKey: "faculty.name", header: "Faculty" },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => handleEdit(row.original)}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDelete(row.original.id)}
              className="text-red-600"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const table = useReactTable({
    data: educations ?? [],
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
  });

  if (isLoading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">Error loading data.</div>;

  return (
    <div className="w-full p-4 md:p-8">
      <div className="flex items-center justify-between py-4">
        <h1 className="text-2xl font-bold">Education Records</h1>
        <Button onClick={handleAddNew}>
          <Plus className="mr-2 h-4 w-4" /> Add New
        </Button>
      </div>
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        {/* Pagination buttons */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {selectedEducation ? "Edit Education" : "Add New Education"}
            </DialogTitle>
          </DialogHeader>
          <EducationForm
            education={selectedEducation}
            countries={countries}
            faculties={faculties}
            onSave={onSubmit}
            isSaving={
              createMutation.isPending || updateMutation.isPending
            }
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this
              education record.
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

export default function EducationPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <EducationPageContent />
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
