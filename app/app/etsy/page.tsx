'use client';

import { useState } from 'react';
import { Store, Plus, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface EtsyStore {
  id: string;
  name: string;
  category: string;
  status: 'active' | 'pending';
}

const CATEGORIES = [
  'Crochet',
  'Macrame',
  'Punch needle',
  'Jewelry',
  'Home decor',
  'Ceramics',
  'Digital products',
  'Clothing',
  'Accessories',
  'Other',
];

export default function EtsyAutomationPage() {
  const [stores, setStores] = useState<EtsyStore[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [newStoreName, setNewStoreName] = useState('');
  const [newStoreCategory, setNewStoreCategory] = useState('');

  const MAX_STORES = 10;
  const BASE_PRICE = 100;
  const ADDITIONAL_STORE_PRICE = 50;

  const handleConnectStore = () => {
    if (!newStoreName || !newStoreCategory) return;

    if (stores.length >= MAX_STORES) {
      alert('Maximum 10 stores per account');
      return;
    }

    // TODO: Replace this with real Etsy OAuth + n8n workflow trigger
    const newStore: EtsyStore = {
      id: Date.now().toString(),
      name: newStoreName,
      category: newStoreCategory,
      status: 'active',
    };

    setStores([...stores, newStore]);
    setNewStoreName('');
    setNewStoreCategory('');
    setIsDialogOpen(false);
  };

  const filteredStores = selectedCategory
    ? stores.filter((store) => store.category === selectedCategory)
    : stores;

  const totalCost = stores.length > 0
    ? BASE_PRICE + (stores.length - 1) * ADDITIONAL_STORE_PRICE
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Etsy Automation</h1>
        <p className="mt-2 text-muted-foreground">
          Connect your Etsy stores and let automations handle product uploads.
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Pricing Information</AlertTitle>
        <AlertDescription>
          <ul className="mt-2 space-y-1 text-sm">
            <li>• First Etsy store: $100/month</li>
            <li>• Each additional store: +$50/month</li>
            <li>• Maximum 10 stores per account</li>
          </ul>
        </AlertDescription>
      </Alert>

      {stores.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Store className="h-8 w-8 text-muted-foreground" />
            </div>
            <CardTitle>No Etsy stores connected yet</CardTitle>
            <CardDescription>
              Connect your first Etsy store to start automating your product uploads
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-8">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Plus className="mr-2 h-4 w-4" />
                  Connect your first Etsy store
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Connect Etsy Store</DialogTitle>
                  <DialogDescription>
                    Enter your store details to connect it to Otocommerce
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="store-name">Store Name</Label>
                    <Input
                      id="store-name"
                      placeholder="My Awesome Store"
                      value={newStoreName}
                      onChange={(e) => setNewStoreName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-category">Category</Label>
                    <Select value={newStoreCategory} onValueChange={setNewStoreCategory}>
                      <SelectTrigger id="store-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleConnectStore}
                    className="w-full"
                    disabled={!newStoreName || !newStoreCategory}
                  >
                    Connect Store
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                You have <span className="font-semibold text-foreground">{stores.length}</span>{' '}
                connected Etsy {stores.length === 1 ? 'store' : 'stores'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Estimated total:{' '}
                <span className="font-semibold text-foreground">
                  ${BASE_PRICE} + {stores.length - 1} × ${ADDITIONAL_STORE_PRICE} = ${totalCost}/month
                </span>
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button disabled={stores.length >= MAX_STORES}>
                  <Plus className="mr-2 h-4 w-4" />
                  Connect new store
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Connect Etsy Store</DialogTitle>
                  <DialogDescription>
                    Enter your store details to connect it to Otocommerce
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="store-name">Store Name</Label>
                    <Input
                      id="store-name"
                      placeholder="My Awesome Store"
                      value={newStoreName}
                      onChange={(e) => setNewStoreName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-category">Category</Label>
                    <Select value={newStoreCategory} onValueChange={setNewStoreCategory}>
                      <SelectTrigger id="store-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleConnectStore}
                    className="w-full"
                    disabled={!newStoreName || !newStoreCategory}
                  >
                    Connect Store
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-8 lg:grid-cols-4">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-base">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <Button
                  variant={selectedCategory === null ? 'default' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setSelectedCategory(null)}
                >
                  All stores ({stores.length})
                </Button>
                {CATEGORIES.map((category) => {
                  const count = stores.filter((s) => s.category === category).length;
                  if (count === 0) return null;
                  return (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? 'default' : 'ghost'}
                      className="w-full justify-between"
                      onClick={() => setSelectedCategory(category)}
                    >
                      <span>{category}</span>
                      <Badge variant="secondary">{count}</Badge>
                    </Button>
                  );
                })}
              </CardContent>
            </Card>

            <div className="space-y-4 lg:col-span-3">
              {filteredStores.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex h-32 items-center justify-center">
                    <p className="text-sm text-muted-foreground">
                      No stores in this category
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredStores.map((store, index) => {
                  const storeNumber = stores.findIndex((s) => s.id === store.id) + 1;
                  const isFirstStore = storeNumber === 1;
                  const monthlyPrice = isFirstStore ? BASE_PRICE : ADDITIONAL_STORE_PRICE;

                  return (
                    <Card key={store.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
                              <Store className="h-6 w-6 text-primary-foreground" />
                            </div>
                            <div>
                              <CardTitle>{store.name}</CardTitle>
                              <CardDescription>{store.category}</CardDescription>
                            </div>
                          </div>
                          <Badge
                            variant={store.status === 'active' ? 'default' : 'secondary'}
                          >
                            {store.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm">
                          <div>
                            <p className="text-muted-foreground">Billing</p>
                            <p className="mt-1 font-semibold">
                              {isFirstStore ? (
                                <>Base: ${monthlyPrice}/month</>
                              ) : (
                                <>Additional store: +${monthlyPrice}/month</>
                              )}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Store #{storeNumber}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
      {/* TODO: Trigger n8n workflow to set up Etsy automation */}
      {/* TODO: Integrate Stripe for Etsy subscription billing */}
    </div>
  );
}
