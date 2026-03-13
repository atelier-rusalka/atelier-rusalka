import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  ProductIngredientsTable,
  ProductIngredientRow,
} from "./ProductIngredientsTable";
import {
  ProductMethodTable,
  MethodStepRow,
} from "./ProductMethodTable";

const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  skin_type: z.string().optional(),
  category: z.string().optional(),
  product_level: z.string().optional(),
  manufacturer_id: z.string().optional(),
  formulator: z.string().optional(),
  formulator_email: z.string().email("Invalid email").optional().or(z.literal("")),
  testing_organism: z.string().optional(),
  status_of_tests: z.string().optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  initialData?: any;
  initialIngredients?: ProductIngredientRow[];
  initialMethodSteps?: MethodStepRow[];
  onSubmit: (data: ProductFormData, ingredients: ProductIngredientRow[], methodSteps: MethodStepRow[]) => Promise<void>;
  onCancel: () => void;
}

export const ProductForm = ({
  initialData,
  initialIngredients = [],
  initialMethodSteps = [],
  onSubmit,
  onCancel,
}: ProductFormProps) => {
  const [manufacturers, setManufacturers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [productIngredients, setProductIngredients] =
    useState<ProductIngredientRow[]>(initialIngredients);
  const [methodSteps, setMethodSteps] = useState<MethodStepRow[]>(initialMethodSteps);

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialData?.name || "",
      skin_type: initialData?.skin_type || "",
      category: initialData?.category || "",
      product_level: initialData?.product_level || "",
      manufacturer_id: initialData?.manufacturer_id || "",
      formulator: initialData?.formulator || "",
      formulator_email: initialData?.formulator_email || "",
      testing_organism: initialData?.testing_organism || "",
      status_of_tests: initialData?.status_of_tests || "",
    },
  });

  useEffect(() => {
    fetchManufacturers();
  }, []);

  const fetchManufacturers = async () => {
    const { data } = await supabase
      .from("manufacturers")
      .select("id, name")
      .order("name");
    if (data) setManufacturers(data);
  };

  const handleSubmit = async (data: ProductFormData) => {
    setLoading(true);
    try {
      // Convert empty strings to null for UUID fields
      const cleanedData = {
        ...data,
        manufacturer_id: data.manufacturer_id || null,
      };
      await onSubmit(cleanedData, productIngredients, methodSteps);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product Name *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter product name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="skin_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Skin Type</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="e.g., All skin types, Dry, Oily" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Serum">Serum</SelectItem>
                    <SelectItem value="Moisturizer">Moisturizer</SelectItem>
                    <SelectItem value="Cleanser">Cleanser</SelectItem>
                    <SelectItem value="Foaming Shower Gel">Foaming Shower Gel</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="product_level"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product Level</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select product level" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="End Product">End Product</SelectItem>
                    <SelectItem value="Base">Base</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="manufacturer_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Manufacturer</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a manufacturer" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {manufacturers.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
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
            name="formulator"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Formulator</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Formulator name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="formulator_email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Formulator Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder="formulator@example.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="testing_organism"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Testing Organism</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Testing organization name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status_of_tests"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status of Tests</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="e.g., In Progress, Completed, Pending" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <ProductIngredientsTable
          ingredients={productIngredients}
          onChange={setProductIngredients}
        />

        <ProductMethodTable
          steps={methodSteps}
          onChange={setMethodSteps}
        />

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : initialData ? "Update Product" : "Create Product"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
