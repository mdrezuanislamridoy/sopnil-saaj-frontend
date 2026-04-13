import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { useProductStore } from '../../store/productStore';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import { toast } from 'sonner';

interface ProductVariant {
  size: string;
  price: number;
  comparePrice?: number;
  stock: number;
}

interface ProductFormFieldsProps {
  formData: {
    name: string;
    slug: string;
    description: string;
    sku: string;
    categoryId: string;
    isFeatured: boolean;
  };
  setFormData: (data: any) => void;
  categories: any[];
  variants: ProductVariant[];
  handleAddVariant: () => void;
  handleRemoveVariant: (index: number) => void;
  handleVariantChange: (index: number, field: keyof ProductVariant, value: any) => void;
  setImages: (files: File[]) => void;
  imagePreviews: string[];
  setImagePreviews: (previews: string[]) => void;
  selectedProduct: any;
  images: File[];
}

const ProductFormFields = ({
  formData,
  setFormData,
  categories,
  variants,
  handleAddVariant,
  handleRemoveVariant,
  handleVariantChange,
  setImages,
  imagePreviews,
  setImagePreviews,
  selectedProduct,
  images
}: ProductFormFieldsProps) => (
  <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Label htmlFor="name">Product Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Classic T-Shirt"
        />
      </div>
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          placeholder="classic-t-shirt"
        />
      </div>
    </div>

    <div>
      <Label htmlFor="description">Description</Label>
      <Textarea
        id="description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Product description..."
        rows={3}
      />
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div>
        <Label htmlFor="sku">SKU</Label>
        <Input
          id="sku"
          value={formData.sku}
          onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
          placeholder="SKU-001"
        />
      </div>
      <div>
        <Label htmlFor="category">Category *</Label>
        <Select value={formData.categoryId} onValueChange={(value) => setFormData({ ...formData, categoryId: value })}>
          <SelectTrigger>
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
        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
        className="w-4 h-4"
      />
      <Label htmlFor="featured">Featured Product</Label>
    </div>

    <div>
      <div className="flex justify-between items-center mb-2">
        <Label>Variants *</Label>
        <Button type="button" size="sm" onClick={handleAddVariant}>
          <Plus className="h-3 w-3 mr-1" />
          Add Variant
        </Button>
      </div>
      <div className="space-y-2">
        {variants.map((variant, index) => (
          <div key={index} className="flex gap-2 items-end p-3 border rounded-lg">
            <div className="flex-1">
              <Label className="text-xs">Size</Label>
              <Input
                value={variant.size}
                onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                placeholder="M"
              />
            </div>
            <div className="flex-1">
              <Label className="text-xs">Price</Label>
              <Input
                type="number"
                value={variant.price}
                onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value) || 0)}
                placeholder="29.99"
              />
            </div>
            <div className="flex-1">
              <Label className="text-xs">Compare Price</Label>
              <Input
                type="number"
                value={variant.comparePrice || ''}
                onChange={(e) => handleVariantChange(index, 'comparePrice', parseFloat(e.target.value) || 0)}
                placeholder="39.99"
              />
            </div>
            <div className="flex-1">
              <Label className="text-xs">Stock</Label>
              <Input
                type="number"
                value={variant.stock}
                onChange={(e) => handleVariantChange(index, 'stock', parseInt(e.target.value) || 0)}
                placeholder="100"
              />
            </div>
            {variants.length > 1 && (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={() => handleRemoveVariant(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>

    <div>
      <Label htmlFor="images">Product Images (Max 5)</Label>
      <Input
        id="images"
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          if (files.length > 5) {
            toast.error('Maximum 5 images allowed');
            return;
          }
          setImages(files);
          
          const previews: string[] = [];
          files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
              previews.push(reader.result as string);
              if (previews.length === files.length) {
                setImagePreviews(previews);
              }
            };
            reader.readAsDataURL(file);
          });
        }}
      />
      {imagePreviews.length > 0 && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {imagePreviews.map((preview, idx) => (
            <img key={idx} src={preview} alt={`Preview ${idx + 1}`} className="w-20 h-20 object-cover rounded border" />
          ))}
        </div>
      )}
      {imagePreviews.length === 0 && selectedProduct?.images?.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-muted-foreground mb-2">Current images:</p>
          <div className="flex gap-2 flex-wrap">
            {selectedProduct.images.map((img: any, idx: number) => (
              <img key={idx} src={img.url} alt={`Current ${idx + 1}`} className="w-20 h-20 object-cover rounded border" />
            ))}
          </div>
        </div>
      )}
      <p className="text-xs text-muted-foreground mt-1">
        {images.length} file(s) selected
      </p>
    </div>
  </div>
);

export default function AdminProducts() {
  const products = useProductStore(state => state.products);
  const categories = useProductStore(state => state.categories);
  const { fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct } = useProductStore(state => state.actions);

  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    sku: '',
    categoryId: '',
    isFeatured: false,
  });
  const [variants, setVariants] = useState<ProductVariant[]>([
    { size: 'M', price: 0, comparePrice: 0, stock: 0 }
  ]);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setIsDeleting(id);
    const success = await deleteProduct(id);
    if (success) {
      toast.success('Product deleted successfully');
    }
    setIsDeleting(null);
  };

  const handleEdit = (product: any) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      sku: product.sku || '',
      categoryId: product.categoryId,
      isFeatured: product.isFeatured,
    });
    setVariants(product.variants || []);
    setEditModalOpen(true);
  };

  const handleAddVariant = () => {
    setVariants([...variants, { size: '', price: 0, comparePrice: 0, stock: 0 }]);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index: number, field: keyof ProductVariant, value: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      sku: '',
      categoryId: '',
      isFeatured: false,
    });
    setVariants([{ size: 'M', price: 0, comparePrice: 0, stock: 0 }]);
    setImages([]);
    setImagePreviews([]);
    setSelectedProduct(null);
  };

  const handleSubmit = async () => {
    // Validation
    // Ensure at least one image is provided (new uploads or existing images)
    const hasExisting = selectedProduct?.images?.length > 0;
    if (images.length === 0 && !hasExisting) {
      toast.error('Product image is required');
      return;
    }
    if (!formData.name || !formData.categoryId || variants.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    const data = new FormData();
    data.append('name', formData.name);
    if (formData.slug) data.append('slug', formData.slug);
    if (formData.description) data.append('description', formData.description);
    if (formData.sku) data.append('sku', formData.sku);
    data.append('categoryId', formData.categoryId);
    data.append('isFeatured', String(formData.isFeatured));
    data.append('variants', JSON.stringify(variants));
    
    images.forEach(file => {
      data.append('images', file);
    });

    let success = false;
    if (selectedProduct) {
      success = await updateProduct(selectedProduct.id, data);
    } else {
      success = await createProduct(data);
    }

    if (success) {
      setEditModalOpen(false);
      setAddModalOpen(false);
      resetForm();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Products Management</h1>
        <Button onClick={() => { resetForm(); setAddModalOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Products ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price (Base)</TableHead>
                <TableHead>Stock (Total)</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length > 0 ? products.map(product => {
                const basePrice = product.variants?.[0]?.price || 0;
                const totalStock = product.variants?.reduce((sum, v) => sum + v.stock, 0) || 0;
                
                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted border">
                        <ImageWithFallback 
                          src={product.images?.[0]?.url || ''} 
                          alt={product.name} 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="capitalize">
                      {categories.find(c => c.id === product.categoryId)?.name || product.categoryId}
                    </TableCell>
                    <TableCell>৳{basePrice}</TableCell>
                    <TableCell>
                      <Badge variant={totalStock > 0 ? 'default' : 'destructive'}>
                        {totalStock > 0 ? `${totalStock} in stock` : 'Out of Stock'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
                          <Edit className="h-3.5 w-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => handleDelete(product.id)}
                          disabled={isDeleting === product.id}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" />
                          {isDeleting === product.id ? 'Deleting...' : 'Delete'}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No products found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Product Modal */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
          </DialogHeader>
          <ProductFormFields 
            formData={formData}
            setFormData={setFormData}
            categories={categories}
            variants={variants}
            handleAddVariant={handleAddVariant}
            handleRemoveVariant={handleRemoveVariant}
            handleVariantChange={handleVariantChange}
            setImages={setImages}
            imagePreviews={imagePreviews}
            setImagePreviews={setImagePreviews}
            selectedProduct={selectedProduct}
            images={images}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAddModalOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Add Product</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Product Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>
          <ProductFormFields 
            formData={formData}
            setFormData={setFormData}
            categories={categories}
            variants={variants}
            handleAddVariant={handleAddVariant}
            handleRemoveVariant={handleRemoveVariant}
            handleVariantChange={handleVariantChange}
            setImages={setImages}
            imagePreviews={imagePreviews}
            setImagePreviews={setImagePreviews}
            selectedProduct={selectedProduct}
            images={images}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditModalOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>Update Product</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
