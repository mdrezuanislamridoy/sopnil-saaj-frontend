import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { toast } from 'sonner';

export default function AdminSettings() {
  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>

      <div className="grid gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Site Name</Label>
              <Input defaultValue="স্বপ্নিল সাজ (Swapnil Saj)" />
            </div>
            <div>
              <Label>Contact Email</Label>
              <Input type="email" defaultValue="info@swapnilsaj.com" />
            </div>
            <div>
              <Label>Contact Phone</Label>
              <Input type="tel" defaultValue="+880 1234-567890" />
            </div>
            <Button onClick={handleSave}>Save Changes</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shipping Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Shipping Cost (Inside Dhaka)</Label>
              <Input type="number" defaultValue="60" />
            </div>
            <div>
              <Label>Free Shipping Threshold</Label>
              <Input type="number" defaultValue="500" />
            </div>
            <Button onClick={handleSave}>Save Changes</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
