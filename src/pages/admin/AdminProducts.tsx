import { useEffect, useState } from "react";
import { Plus, Trash2, Edit, X, Loader2, GripVertical } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../components/ui/dialog";
import { useProductStore } from "../../store/productStore";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";
import { toast } from "sonner";

interface ProductVariant {
  size: string;
  price: number;
  comparePrice?: number;
  color?: string;
  stock: number;
}

interface ImagePreview {
  id: string;
  file?: File;
  preview: string;
  position: number;
}

export default function AdminProducts() {
  const products = useProductStore((state) => state.products);
  const categories = useProductStore((state) => state.categories);
  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const fetchCategories = useProductStore((state) => state.fetchCategories);
  const createProduct = useProductStore((state) => state.createProduct);
  const updateProduct = useProductStore((state) => state.updateProduct);
  const deleteProduct = useProductStore((state) => state.deleteProduct);

  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    sku: "",
    categoryId: "",
    isFeatured: false,
  });
  const [variants, setVariants] = useState<ProductVariant[]>([
    { size: "M", price: 0, comparePrice: 0, stock: 0 },
  ]);
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
  const [draggedImage, setDraggedImage] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsFetching(true);
      await Promise.all([fetchProducts(), fetchCategories()]);
      setIsFetching(false);
    };
    loadData();
  }, [fetchProducts, fetchCategories]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;
    setIsDeleting(id);
    const success = await deleteProduct(id);
    if (success) {
      toast.success("Product deleted successfully");
    }
    setIsDeleting(null);
  };

  const handleEdit = (product: any) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      description: product.description || "",
      sku: product.sku || "",
      categoryId: product.categoryId,
      isFeatured: product.isFeatured,
    });
    setVariants(product.variants || []);
    setImagePreviews(
      product.images?.map((img: any, idx: number) => ({
        id: img.id,
        preview: img.url,
        position: idx,
      })) || [],
    );
    setEditModalOpen(true);
  };

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      { size: "", price: 0, comparePrice: 0, stock: 0 },
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (
    index: number,
    field: keyof ProductVariant,
    value: any,
  ) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    const totalImages = imagePreviews.length + files.length;
    if (totalImages > 5) {
      toast.error(
        `Maximum 5 images allowed. You have ${imagePreviews.length} already.`,
      );
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreviews((prev) => [
          ...prev,
          {
            id: Math.random().toString(),
            file,
            preview: event.target?.result as string,
            position: prev.length,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragStart = (id: string) => {
    setDraggedImage(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetId: string) => {
    if (!draggedImage || draggedImage === targetId) return;

    const draggedIdx = imagePreviews.findIndex(
      (img) => img.id === draggedImage,
    );
    const targetIdx = imagePreviews.findIndex((img) => img.id === targetId);

    const updated = [...imagePreviews];
    [updated[draggedIdx], updated[targetIdx]] = [
      updated[targetIdx],
      updated[draggedIdx],
    ];

    updated.forEach((img, idx) => {
      img.position = idx;
    });

    setImagePreviews(updated);
    setDraggedImage(null);
  };

  const handleRemoveImage = (id: string) => {
    setImagePreviews((prev) => prev.filter((img) => img.id !== id));
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      sku: "",
      categoryId: "",
      isFeatured: false,
    });
    setVariants([{ size: "M", price: 0, comparePrice: 0, stock: 0 }]);
    setImagePreviews([]);
    setSelectedProduct(null);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.categoryId || variants.length === 0) {
      toast.error("Please fill all required fields");
      return;
    }

    const newFiles = imagePreviews.filter((img) => img.file);
    const existingImages = imagePreviews.filter((img) => !img.file);

    if (newFiles.length === 0 && existingImages.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    try {
      setIsSubmitting(true);

      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("slug", formData.slug || "");
      formDataToSend.append("description", formData.description || "");
      formDataToSend.append("sku", formData.sku || "");
      formDataToSend.append("categoryId", formData.categoryId);
      formDataToSend.append("isFeatured", String(formData.isFeatured));
      formDataToSend.append("variants", JSON.stringify(variants));

      // Add image positions
      const imagePositions = imagePreviews.map((img, idx) => ({
        id: img.id,
        position: idx,
        isNew: !!img.file,
      }));
      formDataToSend.append("imagePositions", JSON.stringify(imagePositions));

      newFiles.forEach((img) => {
        if (img.file) {
          formDataToSend.append("images", img.file);
        }
      });

      let success = false;
      if (selectedProduct) {
        success = await updateProduct(selectedProduct.id, formDataToSend);
      } else {
        success = await createProduct(formDataToSend);
      }

      if (success) {
        setEditModalOpen(false);
        setAddModalOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Failed to submit product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const ImagePreviewSection = () => {
    if (imagePreviews.length === 0) return null;

    return (
      <div className="space-y-2 flex">
        <div className="flex items-center justify-between">
          <Label>Image Preview</Label>
          <span className="text-xs text-muted-foreground">Drag to reorder</span>
        </div>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {imagePreviews.map((img, idx) => (
            <div
              key={img.id}
              draggable
              onDragStart={() => handleDragStart(img.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(img.id)}
              className={`relative group flex items-center gap-2 p-2 border rounded transition-all ${
                draggedImage === img.id
                  ? "opacity-50 bg-muted"
                  : "hover:bg-muted/50"
              }`}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0 cursor-grab active:cursor-grabbing" />
              <img
                src={img.preview}
                alt={`Preview ${idx + 1}`}
                className="w-16 h-16 object-cover rounded border flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">#{idx + 1}</span>
                  {idx === 0 && (
                    <Badge variant="default" className="text-xs">
                      Primary
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  Position {idx + 1}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemoveImage(img.id)}
                disabled={isSubmitting}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Products Management</h1>
        <Button
          onClick={() => {
            resetForm();
            setAddModalOpen(true);
          }}
          disabled={isFetching}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Products ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isFetching ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
              <span className="text-muted-foreground">Loading products...</span>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length > 0 ? (
                  products.map((product) => {
                    const basePrice = product.variants?.[0]?.price || 0;
                    const totalStock =
                      product.variants?.reduce((sum, v) => sum + v.stock, 0) ||
                      0;

                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted border">
                            <ImageWithFallback
                              src={product.images?.[0]?.url || ""}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {product.name}
                        </TableCell>
                        <TableCell>
                          {categories.find((c) => c.id === product.categoryId)
                            ?.name || "N/A"}
                        </TableCell>
                        <TableCell>৳{basePrice}</TableCell>
                        <TableCell>
                          <Badge
                            variant={totalStock > 0 ? "default" : "destructive"}
                          >
                            {totalStock}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(product)}
                              disabled={isSubmitting}
                            >
                              <Edit className="h-3.5 w-3.5 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(product.id)}
                              disabled={
                                isDeleting === product.id || isSubmitting
                              }
                            >
                              {isDeleting === product.id ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                                  Deleting...
                                </>
                              ) : (
                                <>
                                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                                  Delete
                                </>
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No products found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Product Modal */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
          </DialogHeader>

          <div className="">
            {/* Left: Form */}
            <div className="lg:col-span-2 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Product Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter product name"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <Label>Slug</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    placeholder="product-slug"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Product description"
                  rows={3}
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>SKU</Label>
                  <Input
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData({ ...formData, sku: e.target.value })
                    }
                    placeholder="SKU-001"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <Label>Category *</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, categoryId: value })
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger disabled={isSubmitting}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.isFeatured}
                  onChange={(e) =>
                    setFormData({ ...formData, isFeatured: e.target.checked })
                  }
                  className="w-4 h-4"
                  disabled={isSubmitting}
                />
                <Label htmlFor="featured">Featured Product</Label>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label>Variants *</Label>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAddVariant}
                    disabled={isSubmitting}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {variants.map((variant, index) => (
                    <div
                      key={index}
                      className="flex gap-2 items-end p-2 border rounded"
                    >
                      <Input
                        placeholder="Size"
                        value={variant.size}
                        onChange={(e) =>
                          handleVariantChange(index, "size", e.target.value)
                        }
                        className="w-20"
                        disabled={isSubmitting}
                      />
                      <Input
                        type="number"
                        placeholder="Price"
                        value={variant.price}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "price",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                        className="flex-1"
                        disabled={isSubmitting}
                      />
                      <Input
                        type="number"
                        placeholder="Compare"
                        value={variant.comparePrice || ""}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "comparePrice",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                        className="flex-1"
                        disabled={isSubmitting}
                      />
                      <Input
                        placeholder="Color"
                        value={(variant as any).color || ""}
                        onChange={(e) =>
                          handleVariantChange(index, "color", e.target.value)
                        }
                        className="flex-1"
                        disabled={isSubmitting}
                      />
                      <Input
                        type="number"
                        placeholder="Stock"
                        value={variant.stock === 0 ? "" : variant.stock}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "stock",
                            parseInt(e.target.value) || 0,
                          )
                        }
                        className="w-20"
                        disabled={isSubmitting}
                      />
                      {variants.length > 1 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => handleRemoveVariant(index)}
                          disabled={isSubmitting}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Images */}
            <div className="space-y-4">
              <div>
                <Label>Product Images (Max 5) *</Label>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={isSubmitting || imagePreviews.length >= 5}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {imagePreviews.length}/5 images
                </p>
              </div>

              <ImagePreviewSection />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setAddModalOpen(false);
                resetForm();
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Add Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Product Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>

          <div className="">
            {/* Left: Form */}
            <div className="lg:col-span-2 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Product Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter product name"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <Label>Slug</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    placeholder="product-slug"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Product description"
                  rows={3}
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>SKU</Label>
                  <Input
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData({ ...formData, sku: e.target.value })
                    }
                    placeholder="SKU-001"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <Label>Category *</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, categoryId: value })
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger disabled={isSubmitting}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured-edit"
                  checked={formData.isFeatured}
                  onChange={(e) =>
                    setFormData({ ...formData, isFeatured: e.target.checked })
                  }
                  className="w-4 h-4"
                  disabled={isSubmitting}
                />
                <Label htmlFor="featured-edit">Featured Product</Label>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label>Variants *</Label>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAddVariant}
                    disabled={isSubmitting}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {variants.map((variant, index) => (
                    <div
                      key={index}
                      className="flex gap-2 items-end p-2 border rounded"
                    >
                      <Input
                        placeholder="Size"
                        value={variant.size}
                        onChange={(e) =>
                          handleVariantChange(index, "size", e.target.value)
                        }
                        className="w-20"
                        disabled={isSubmitting}
                      />
                      <Input
                        type="number"
                        placeholder="Price"
                        value={variant.price}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "price",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                        className="flex-1"
                        disabled={isSubmitting}
                      />
                      <Input
                        type="number"
                        placeholder="Compare"
                        value={variant.comparePrice || ""}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "comparePrice",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                        className="flex-1"
                        disabled={isSubmitting}
                      />
                      <Input
                        placeholder="Color"
                        value={(variant as any).color || ""}
                        onChange={(e) =>
                          handleVariantChange(index, "color", e.target.value)
                        }
                        className="flex-1"
                        disabled={isSubmitting}
                      />
                      <Input
                        type="number"
                        placeholder="Stock"
                        value={variant.stock}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "stock",
                            parseInt(e.target.value) || 0,
                          )
                        }
                        className="w-20"
                        disabled={isSubmitting}
                      />
                      {variants.length > 1 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => handleRemoveVariant(index)}
                          disabled={isSubmitting}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Images */}
            <div className="space-y-4">
              <div>
                <Label>Product Images (Max 5) *</Label>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={isSubmitting || imagePreviews.length >= 5}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {imagePreviews.length}/5 images
                </p>
              </div>

              <ImagePreviewSection />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditModalOpen(false);
                resetForm();
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
