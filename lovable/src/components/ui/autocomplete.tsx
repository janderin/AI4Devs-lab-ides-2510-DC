import * as React from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface AutocompleteOption {
  id: string;
  name: string;
}

interface AutocompleteProps {
  value?: string;
  onValueChange: (value: string) => void;
  options: AutocompleteOption[];
  onSearch: (search: string) => void;
  placeholder?: string;
  emptyText?: string;
  allowCreate?: boolean;
  onCreate?: (name: string) => void;
  disabled?: boolean;
  className?: string;
}

export function Autocomplete({
  value,
  onValueChange,
  options,
  onSearch,
  placeholder = "Seleccionar...",
  emptyText = "No se encontraron resultados",
  allowCreate = true,
  onCreate,
  disabled = false,
  className,
}: AutocompleteProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");

  const selectedOption = options.find((option) => option.id === value);

  const handleSearch = (search: string) => {
    setSearchValue(search);
    onSearch(search);
  };

  const handleCreate = () => {
    if (onCreate && searchValue.trim()) {
      onCreate(searchValue.trim());
      setSearchValue("");
      setOpen(false);
    }
  };

  const showCreateOption = allowCreate && 
    searchValue.trim() && 
    !options.some((opt) => opt.name.toLowerCase() === searchValue.toLowerCase());

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn("w-full justify-between", className)}
        >
          {selectedOption ? selectedOption.name : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput 
            placeholder={placeholder} 
            value={searchValue}
            onValueChange={handleSearch}
          />
          <CommandEmpty>
            <div className="py-2 text-center text-sm text-muted-foreground">
              {emptyText}
            </div>
          </CommandEmpty>
          <CommandGroup>
            {options.map((option) => (
              <CommandItem
                key={option.id}
                value={option.id}
                onSelect={() => {
                  onValueChange(option.id);
                  setSearchValue("");
                  setOpen(false);
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    value === option.id ? "opacity-100" : "opacity-0"
                  )}
                />
                {option.name}
              </CommandItem>
            ))}
            {showCreateOption && (
              <CommandItem
                onSelect={handleCreate}
                className="text-primary"
              >
                <Plus className="mr-2 h-4 w-4" />
                Crear "{searchValue}"
              </CommandItem>
            )}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
