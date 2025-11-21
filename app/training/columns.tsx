"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type Training = {
  id: string;
  training_name: string;
  staff_name: string;
  country: {
    id: string;
    name: string;
  };
  institution_name: string;
  year_of_completion: string;
  note?: string;
};

type ActionsCellProps = {
  row: {
    original: Training;
  };
  onEdit: (training: Training) => void;
  onDelete: (id: string) => void;
};

export const getColumns = (
  onEdit: (training: Training) => void,
  onDelete: (id: string) => void
): ColumnDef<Training>[] => [
  {
    accessorKey: "training_name",
    header: "Training Name",
  },
  {
    accessorKey: "staff_name",
    header: "Staff Name",
  },
  {
    accessorKey: "institution_name",
    header: "Institution",
  },
  {
    accessorKey: "year_of_completion",
    header: "Year",
  },
  {
    accessorKey: "country.name",
    header: "Country",
  },
  {
    id: "actions",
    cell: ({ row }: ActionsCellProps) => {
      const training = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onEdit(training)}>
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(training.id)}
              className="text-red-600"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
