import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit, X, Loader2 } from 'lucide-react';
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

export default function AdminProducts() {
  const products = useProductStore(state => state.products);
  const categories = useProductStore(state => state.categories);
  const { fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct } = useProductStore(state => state.actions);

  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  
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
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setIsFetching(true);
      await Promise.all([fetchProducts(), fetchCategories()]);
      setIsFetching(false);
    };
    loadData();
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
    setSelectedFiles([]);
    setImagePreviews([]);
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    setSelectedFiles(files);

    const previews: string[] = [];
    let loaded = 0;

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        previews.push(event.target?.result as string);
        loaded++;
        if (loaded === files.length) {
          setImagePreviews(previews);
        }
      };
      reader.readAsDataURL(file);
    });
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
    setSelectedFiles([]);
    setImagePreviews([]);
    setSelectedProduct(null);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.categoryId || variants.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    const hasExisting = selectedProduct?.images?.length > 0;
    if (selectedFiles.length === 0 && !hasExisting) {
      toast.error('Please select at least one image');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('slug', formData.slug || '');
      formDataToSend.append('description', formData.description || '');
      formDataToSend.append('sku', formData.sku || '');
      formDataToSend.append('categoryId', formData.categoryId);
      formDataToSend.append('isFeatured', String(formData.isFeatured));
      formDataToSend.append('variants', JSON.stringify(variants));

      selectedFiles.forEach((file) => {
        formDataToSend.append('images', file);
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
      console.error('Submit error:', error);
      toast.error('Failed to submit product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Products Management</h1>
        <Button 
          onClick={() => { resetForm(); setAddModalOpen(true); }}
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
                      <TableCell>
                        {categories.find(c => c.id === product.categoryId)?.name || 'N/A'}
                      </TableCell>
                      <TableCell>৳{basePrice}</TableCell>
                      <TableCell>
                        <Badge variant={totalStock > 0 ? 'default' : 'destructive'}>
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
                            disabled={isDeleting === product.id || isSubmitting}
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
                }) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Product Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter product name"
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <Label>Slug</Label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="product-slug"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="SKU-001"
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <Label>Category *</Label>
                <Select 
                  value={formData.categoryId} 
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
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
                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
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
              <div className="space-y-2">
                {variants.map((variant, index) => (
                  <div key={index} className="flex gap-2 items-end p-2 border rounded">
                    <Input
                      placeholder="Size"
                      value={variant.size}
                      onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                      className="w-20"
                      disabled={isSubmitting}
                    />
                    <Input
                      type="number"
                      placeholder="Price"
                      value={variant.price}
                      onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value) || 0)}
                      className="flex-1"
                      disabled={isSubmitting}
                    />
                    <Input
                      type="number"
                      placeholder="Compare"
                      value={variant.comparePrice || ''}
                      onChange={(e) => handleVariantChange(index, 'comparePrice', parseFloat(e.target.value) || 0)}
                      className="flex-1"
                      disabled={isSubmitting}
                    />
                    <Input
                      type="number"
                      placeholder="Stock"
                      value={variant.stock}
                      onChange={(e) => handleVariantChange(index, 'stock', parseInt(e.target.value) || 0)}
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

            <div>
              <Label>Product Images (Max 5) *</Label>
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                disabled={isSubmitting}
              />
              {imagePreviews.length > 0 && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {imagePreviews.map((preview, idx) => (
                    <img key={idx} src={preview} alt={`Preview ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {selectedFiles.length} file(s) selected
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => { setAddModalOpen(false); resetForm(); }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Add Product'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Product Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Product Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter product name"
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <Label>Slug</Label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="product-slug"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="SKU-001"
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <Label>Category *</Label>
                <Select 
                  value={formData.categoryId} 
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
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
                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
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
              <div className="space-y-2">
                {variants.map((variant, index) => (
                  <div key={index} className="flex gap-2 items-end p-2 border rounded">
                    <Input
                      placeholder="Size"
                      value={variant.size}
                      onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                      className="w-20"
                      disabled={isSubmitting}
                    />
                    <Input
                      type="number"
                      placeholder="Price"
                      value={variant.price}
                      onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value) || 0)}
                      className="flex-1"
                      disabled={isSubmitting}
                    />
                    <Input
                      type="number"
                      placeholder="Compare"
                      value={variant.comparePrice || ''}
                      onChange={(e) => handleVariantChange(index, 'comparePrice', parseFloat(e.target.value) || 0)}
                      className="flex-1"
                      disabled={isSubmitting}
                    />
                    <Input
                      type="number"
                      placeholder="Stock"
                      value={variant.stock}
                      onChange={(e) => handleVariantChange(index, 'stock', parseInt(e.target.value) || 0)}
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

            {selectedProduct?.images?.length > 0 && (
              <div>
                <Label>Current Images</Label>
                <div className="flex gap-2 flex-wrap">
                  {selectedProduct.images.map((img: any, idx: number) => (
                    <img key={idx} src={img.url} alt={`Current ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label>Add New Images (Max 5)</Label>
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                disabled={isSubmitting}
              />
              {imagePreviews.length > 0 && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {imagePreviews.map((preview, idx) => (
                    <img key={idx} src={preview} alt={`Preview ${idx + 1}`} className="w-16 h-16 object-cover rounded border" />
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {selectedFiles.length} new file(s) selected
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => { setEditModalOpen(false); resetForm(); }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Product'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
