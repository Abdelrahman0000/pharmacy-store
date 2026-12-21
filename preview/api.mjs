import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import {
  branches,
  products,
  branchProductRows,
  zones,
  branchZoneRates,
  demoUser,
  demoAddress,
} from './demo-data.mjs';

const PORT = Number(process.env.PORT ?? 4000);

const users = [structuredClone(demoUser)];
const carts = new Map();
const addresses = [structuredClone(demoAddress)];
const orders = [];
let orderCounter = 0;

const branchProducts = branchProductRows.map(([branchId, productId, sellingPrice], index) => ({
  id: index + 1,
  branchId,
  productId,
  sellingPrice,
  isAvailable: true,
  branch: branches.find((branch) => branch.id === branchId),
  product: products.find((product) => product.id === productId),
}));

const rates = branchZoneRates.map(([branchId, zoneId, service, fee, minMinutes, maxMinutes], index) => ({
  id: index + 1,
  branchId,
  zoneId,
  service,
  fee,
  minMinutes,
  maxMinutes,
  isActive: true,
  branch: branches.find((branch) => branch.id === branchId),
  zone: zones.find((zone) => zone.id === zoneId),
}));

const categories = [
  {
    id: 1,
    key: 'pain',
    nameAr: 'مسكنات',
    nameEn: 'Pain relief',
    description: null,
    imageUrl: null,
    sortOrder: 1,
    isActive: true,
    createdAt: '2026-12-21T09:00:00.000Z',
    updatedAt: '2026-12-21T09:00:00.000Z',
    productCount: 0,
  },
  {
    id: 2,
    key: 'daily-care',
    nameAr: 'عناية يومية',
    nameEn: 'Daily care',
    description: null,
    imageUrl: null,
    sortOrder: 2,
    isActive: true,
    createdAt: '2026-12-21T09:00:00.000Z',
    updatedAt: '2026-12-21T09:00:00.000Z',
    productCount: 0,
  },
];

function send(res, status, body) {
  const payload = JSON.stringify(body ?? null);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Idempotency-Key',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      if (!data) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve({});
      }
    });
  });
}

function currentUser(req) {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer demo-')) {
    return null;
  }
  const id = Number(header.replace('Bearer demo-', ''));
  return users.find((user) => user.id === id) ?? null;
}

function publicUser(user) {
  const { password, ...rest } = user;
  return rest;
}

function cartFor(userId) {
  if (!carts.has(userId)) {
    return null;
  }
  const cart = carts.get(userId);
  return {
    id: cart.id,
    userId,
    branchId: cart.branchId,
    branch: { id: cart.branchId, name: branches.find((branch) => branch.id === cart.branchId)?.name ?? '' },
    items: cart.items.map((item) => ({
      id: item.id,
      cartId: cart.id,
      productId: item.productId,
      quantity: item.quantity,
      product: products.find((product) => product.id === item.productId),
    })),
  };
}

function priceFor(branchId, productId) {
  const row = branchProducts.find((item) => item.branchId === branchId && item.productId === productId);
  return row ? Number(row.sellingPrice) : null;
}

function orderSummary(order) {
  const branch = branches.find((item) => item.id === order.branchId);
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    service: order.service,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    totalAmount: order.totalAmount,
    recipientName: order.recipientName,
    recipientPhone: order.recipientPhone,
    addressSnapshot: order.addressSnapshot,
    estimatedMinMinutes: order.estimatedMinMinutes,
    estimatedMaxMinutes: order.estimatedMaxMinutes,
    customerNotes: order.customerNotes,
    placedAt: order.placedAt,
    prepareByAt: order.prepareByAt,
    branch: { id: order.branchId, name: branch?.name ?? '' },
    _count: { items: order.items.length },
  };
}

function orderDetail(order) {
  return {
    ...orderSummary(order),
    userId: order.userId,
    discountAmount: order.discountAmount,
    paymentMethod: order.paymentMethod,
    scheduledStartAt: order.scheduledStartAt,
    scheduledEndAt: order.scheduledEndAt,
    prepareFromAt: order.prepareFromAt,
    items: order.items,
    events: order.events,
    delivery: null,
  };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const path = url.pathname.replace(/\/$/, '') || '/';
  const method = req.method ?? 'GET';

  if (method === 'OPTIONS') {
    send(res, 204, null);
    return;
  }

  if (method === 'GET' && path === '/') {
    send(res, 200, 'Welcome to our Pharmacy!');
    return;
  }

  if (method === 'GET' && path === '/categories') {
    send(res, 200, categories);
    return;
  }

  if (method === 'GET' && path.startsWith('/categories/')) {
    const key = path.split('/')[2];
    const category = categories.find((item) => item.key === key);
    send(res, 200, category ?? { message: `Category ${key} not found`, statusCode: 404 });
    return;
  }

  if (method === 'GET' && path === '/products') {
    send(res, 200, products.map((product) => ({ ...product, categories: product.categories ?? [] })));
    return;
  }

  if (method === 'GET' && path === '/products/filter') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const categoryKeys = (url.searchParams.get('category') ?? '').split(',').filter(Boolean);
    const manufacturer = url.searchParams.get('manufacturer') ?? '';
    const prescription = url.searchParams.get('prescription');
    const availability = url.searchParams.get('availability') ?? 'anywhere';
    const branchId = Number(url.searchParams.get('branchId') ?? 0) || null;
    const minPrice = Number(url.searchParams.get('minPrice') ?? '') || null;
    const maxPrice = Number(url.searchParams.get('maxPrice') ?? '') || null;
    const sort = url.searchParams.get('sort') ?? 'newest';
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
    const limit = Math.min(60, Math.max(1, Number(url.searchParams.get('limit') ?? 24) || 24));

    const withOffers = products.map((product) => {
      const offers = branchProducts
        .filter((row) => row.productId === product.id)
        .map((row) => ({
          branchProductId: row.id,
          branchId: row.branchId,
          branchName: row.branch.name,
          price: Number(row.sellingPrice),
        }));
      const prices = offers.map((offer) => offer.price);
      const effective = branchId ? prices.length && priceFor(branchId, product.id) : null;
      return {
        ...product,
        categories: product.categories ?? [],
        offers,
        minPrice: prices.length ? Math.min(...prices).toFixed(2) : null,
        maxPrice: prices.length ? Math.max(...prices).toFixed(2) : null,
        effectivePrice: effective === null ? null : Number(effective).toFixed(2),
      };
    });

    let list = withOffers;
    if (q) {
      list = list.filter((item) =>
        [item.name, item.activeIngredient, item.manufacturer, item.barcode ?? '']
          .join(' ')
          .toLowerCase()
          .includes(q),
      );
    }
    if (categoryKeys.length > 0) {
      list = list.filter((item) => item.categories.some((category) => categoryKeys.includes(category.key)));
    }
    if (manufacturer) {
      list = list.filter((item) => item.manufacturer === manufacturer);
    }
    if (minPrice !== null || maxPrice !== null) {
      list = list.filter((item) => {
        const price = Number(item.effectivePrice ?? item.minPrice);
        if (!Number.isFinite(price)) {
          return false;
        }
        return (minPrice === null || price >= minPrice) && (maxPrice === null || price <= maxPrice);
      });
    }
    if (prescription === 'true') {
      list = list.filter((item) => item.requiresPrescription);
    }
    if (prescription === 'false') {
      list = list.filter((item) => !item.requiresPrescription);
    }
    if (availability === 'inBranch' && branchId) {
      list = list.filter((item) => item.effectivePrice !== null);
    }

    if (sort === 'price-asc' || sort === 'price-desc') {
      const direction = sort === 'price-asc' ? 1 : -1;
      list = [...list].sort((a, b) => {
        const left = Number(a.effectivePrice ?? a.minPrice ?? 0);
        const right = Number(b.effectivePrice ?? b.minPrice ?? 0);
        return (left - right) * direction;
      });
    } else if (sort === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    }

    const total = list.length;
    const start = (page - 1) * limit;
    const priceValues = list
      .map((item) => Number(item.effectivePrice ?? item.minPrice))
      .filter((value) => Number.isFinite(value) && value > 0);
    const manufacturerCounts = new Map();
    for (const item of list) {
      manufacturerCounts.set(item.manufacturer, (manufacturerCounts.get(item.manufacturer) ?? 0) + 1);
    }
    const categoryCounts = new Map();
    for (const item of list) {
      for (const category of item.categories) {
        categoryCounts.set(category.key, (categoryCounts.get(category.key) ?? 0) + 1);
      }
    }

    send(res, 200, {
      data: list.slice(start, start + limit),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      facets: {
        categories: categories
          .filter((category) => categoryCounts.has(category.key))
          .map((category) => ({
            key: category.key,
            nameAr: category.nameAr,
            nameEn: category.nameEn,
            count: categoryCounts.get(category.key),
          })),
        manufacturers: [...manufacturerCounts.entries()]
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => a.name.localeCompare(b.name, 'ar')),
        price: {
          min: priceValues.length ? Math.min(...priceValues) : null,
          max: priceValues.length ? Math.max(...priceValues) : null,
        },
      },
    });
    return;
  }

  if (method === 'GET' && path.startsWith('/products/')) {
    const id = Number(path.split('/')[2]);
    const product = products.find((item) => item.id === id);
    const payload = product ? { ...product, categories: product.categories ?? [] } : null;
    send(res, payload ? 200 : 404, payload ?? { message: `Product with ID ${id} not found`, statusCode: 404 });
    return;
  }

  if (method === 'GET' && path === '/branches') {
    send(res, 200, branches.filter((branch) => branch.isActive));
    return;
  }

  if (method === 'GET' && path === '/branch-products') {
    send(res, 200, branchProducts);
    return;
  }

  if (method === 'GET' && path === '/delivery/zones') {
    send(res, 200, zones);
    return;
  }

  if (method === 'GET' && path === '/delivery/branch-zone-rates') {
    const zoneId = url.searchParams.get('zoneId');
    const branchId = url.searchParams.get('branchId');
    send(
      res,
      200,
      rates.filter((rate) => (!zoneId || rate.zoneId === Number(zoneId)) && (!branchId || rate.branchId === Number(branchId))),
    );
    return;
  }

  if (method === 'POST' && path === '/auth/login') {
    const body = await readBody(req);
    const user = users.find((item) => item.email === body.email);
    if (!user || user.password !== body.password) {
      send(res, 400, { message: 'Invalid email or password', error: 'Bad Request', statusCode: 400 });
      return;
    }
    send(res, 200, { user: publicUser(user), accessToken: `demo-${user.id}` });
    return;
  }

  if (method === 'POST' && path === '/auth/register') {
    const body = await readBody(req);
    if (users.some((item) => item.email === body.email)) {
      send(res, 409, { message: 'User with this email already exists', error: 'Conflict', statusCode: 409 });
      return;
    }
    const user = {
      id: users.length + 901,
      name: body.name,
      email: body.email,
      phone: body.phone,
      password: body.password,
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: false,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    send(res, 201, publicUser(user));
    return;
  }

  if (method === 'POST' && (path === '/auth/verify-email' || path === '/auth/forgot-password')) {
    send(res, 201, { message: 'Preview harness: handled without email delivery' });
    return;
  }

  if (method === 'POST' && path === '/auth/reset-password') {
    send(res, 201, { message: 'Password reset successfully' });
    return;
  }

  if (method === 'GET' && path === '/users/me') {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    send(res, 200, {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      isActive: user.isActive,
      isPhoneVerified: user.isPhoneVerified,
    });
    return;
  }

  if (method === 'GET' && path === '/cart') {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    send(res, 200, cartFor(user.id));
    return;
  }

  if (method === 'POST' && path === '/cart/items') {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const body = await readBody(req);
    const branch = branches.find((item) => item.id === body.branchId && item.deliveryEnabled && item.isActive);
    if (!branch) {
      send(res, 404, { message: 'Active delivery branch not found', error: 'Not Found', statusCode: 404 });
      return;
    }
    if (priceFor(body.branchId, body.productId) === null) {
      send(res, 400, {
        message: 'This product is not available in this branch',
        error: 'Bad Request',
        statusCode: 400,
      });
      return;
    }
    let cart = carts.get(user.id);
    if (cart && cart.branchId !== body.branchId && cart.items.length > 0) {
      send(res, 409, {
        message: 'Your cart contains items from another branch. Clear it first.',
        error: 'Conflict',
        statusCode: 409,
      });
      return;
    }
    if (!cart) {
      cart = { id: Date.now(), branchId: body.branchId, items: [] };
      carts.set(user.id, cart);
    }
    cart.branchId = body.branchId;
    const existing = cart.items.find((item) => item.productId === body.productId);
    if (existing) {
      existing.quantity += body.quantity;
    } else {
      cart.items.push({ id: Date.now() + cart.items.length, productId: body.productId, quantity: body.quantity });
    }
    send(res, 201, cartFor(user.id).items.find((item) => item.productId === body.productId));
    return;
  }

  if (method === 'PATCH' && path.startsWith('/cart/items/')) {
    const user = currentUser(req);
    const cart = user ? carts.get(user.id) : null;
    if (!cart) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const itemId = Number(path.split('/')[3]);
    const body = await readBody(req);
    const item = cart.items.find((entry) => entry.id === itemId);
    if (!item) {
      send(res, 404, { message: 'Cart item not found', statusCode: 404 });
      return;
    }
    item.quantity = body.quantity;
    send(res, 200, { ...item, product: products.find((product) => product.id === item.productId) });
    return;
  }

  if (method === 'DELETE' && path.startsWith('/cart/items/')) {
    const user = currentUser(req);
    const cart = user ? carts.get(user.id) : null;
    if (!cart) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const itemId = Number(path.split('/')[3]);
    cart.items = cart.items.filter((item) => item.id !== itemId);
    send(res, 200, { message: 'Item removed from cart successfully' });
    return;
  }

  if (method === 'DELETE' && path === '/cart') {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const cart = carts.get(user.id);
    if (cart) {
      cart.items = [];
    }
    send(res, 200, { message: 'Cart cleared successfully' });
    return;
  }

  if (path === '/delivery/addresses') {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    if (method === 'GET') {
      send(
        res,
        200,
        addresses
          .filter((address) => address.userId === user.id)
          .map((address) => ({ ...address, zone: zones.find((zone) => zone.id === address.zoneId) })),
      );
      return;
    }
    if (method === 'POST') {
      const body = await readBody(req);
      if (!zones.some((zone) => zone.id === body.zoneId)) {
        send(res, 404, { message: 'Delivery zone not found', statusCode: 404 });
        return;
      }
      const address = {
        id: Date.now(),
        userId: user.id,
        zoneId: body.zoneId,
        label: body.label ?? 'HOME',
        street: body.street,
        buildingNumber: body.buildingNumber,
        floor: body.floor ?? null,
        apartment: body.apartment ?? null,
        landmark: body.landmark ?? null,
        latitude: String(body.latitude),
        longitude: String(body.longitude),
        isPrimary: Boolean(body.isPrimary),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      addresses.push(address);
      send(res, 201, { ...address, zone: zones.find((zone) => zone.id === address.zoneId) });
      return;
    }
  }

  if (method === 'DELETE' && path.startsWith('/delivery/addresses/')) {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const id = Number(path.split('/')[3]);
    const index = addresses.findIndex((address) => address.id === id && address.userId === user.id);
    if (index >= 0) {
      addresses.splice(index, 1);
    }
    send(res, 200, { message: 'Address deleted successfully' });
    return;
  }

  if (method === 'POST' && path === '/checkout') {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const cart = carts.get(user.id);
    if (!cart || cart.items.length === 0) {
      send(res, 400, { message: 'Cart is empty', error: 'Bad Request', statusCode: 400 });
      return;
    }
    const body = await readBody(req);
    const address = addresses.find((item) => item.id === body.addressId && item.userId === user.id);
    if (!address) {
      send(res, 404, { message: 'Address not found', statusCode: 404 });
      return;
    }
    const rate = rates.find(
      (item) => item.branchId === cart.branchId && item.zoneId === address.zoneId && item.service === body.service,
    );
    if (!rate) {
      send(res, 400, { message: 'This branch does not deliver to this zone', statusCode: 400 });
      return;
    }
    const items = cart.items.map((item) => {
      const unitPrice = priceFor(cart.branchId, item.productId) ?? 0;
      const product = products.find((entry) => entry.id === item.productId);
      return {
        id: Date.now() + item.id,
        productId: item.productId,
        productNameSnapshot: product.name,
        quantity: item.quantity,
        unitPrice: unitPrice.toFixed(2),
        totalPrice: (unitPrice * item.quantity).toFixed(2),
      };
    });
    const subtotal = items.reduce((total, item) => total + Number(item.totalPrice), 0);
    const fee = Number(rate.fee);
    orderCounter += 1;
    const now = new Date();
    const order = {
      id: 5000 + orderCounter,
      orderNumber: `PH-${now.getFullYear()}-${String(orderCounter).padStart(4, '0')}`,
      userId: user.id,
      branchId: cart.branchId,
      status: 'PENDING',
      service: body.service,
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'PENDING',
      subtotal: subtotal.toFixed(2),
      deliveryFee: fee.toFixed(2),
      discountAmount: '0.00',
      totalAmount: (subtotal + fee).toFixed(2),
      estimatedMinMinutes: rate.minMinutes,
      estimatedMaxMinutes: rate.maxMinutes,
      scheduledStartAt: null,
      scheduledEndAt: null,
      prepareFromAt: now.toISOString(),
      prepareByAt: new Date(now.getTime() + 30 * 60_000).toISOString(),
      recipientName: body.recipientName,
      recipientPhone: body.recipientPhone,
      customerNotes: body.customerNotes ?? null,
      addressSnapshot: {
        zone: {
          governorate: zones.find((zone) => zone.id === address.zoneId)?.governorate,
          city: zones.find((zone) => zone.id === address.zoneId)?.city,
          name: zones.find((zone) => zone.id === address.zoneId)?.name,
        },
        label: address.label,
        street: address.street,
        buildingNumber: address.buildingNumber,
        floor: address.floor,
        apartment: address.apartment,
        landmark: address.landmark,
        latitude: address.latitude,
        longitude: address.longitude,
      },
      placedAt: now.toISOString(),
      items,
      events: [
        {
          id: 1,
          type: 'STATUS_CHANGED',
          fromValue: null,
          toValue: 'PENDING',
          reason: 'Order created successfully through checkout',
          createdAt: now.toISOString(),
        },
      ],
    };
    orders.push(order);
    cart.items = [];
    send(res, 201, order);
    return;
  }

  if (method === 'GET' && path === '/orders/mine') {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? 20) || 20));
    const mine = orders
      .filter((order) => order.userId === user.id)
      .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());
    const total = mine.length;
    const start = (page - 1) * limit;
    send(res, 200, {
      data: mine.slice(start, start + limit).map(orderSummary),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
    return;
  }

  if (method === 'GET' && path.startsWith('/orders/mine/')) {
    const user = currentUser(req);
    if (!user) {
      send(res, 401, { message: 'Unauthorized', statusCode: 401 });
      return;
    }
    const id = Number(path.split('/')[3]);
    const order = orders.find((entry) => entry.id === id && entry.userId === user.id);
    if (!order) {
      send(res, 404, { message: 'Order not found', error: 'Not Found', statusCode: 404 });
      return;
    }
    send(res, 200, orderDetail(order));
    return;
  }

  if (path === '/notifications/unread-count') {
    send(res, 200, { count: 0 });
    return;
  }

  if (method === 'GET' && path === '/notifications') {
    send(res, 200, {
      data: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 0, unreadCount: 0 },
    });
    return;
  }

  if (path === '/orders' || path.startsWith('/orders/')) {
    send(res, 403, { message: 'You are not allowed to manage orders', error: 'Forbidden', statusCode: 403 });
    return;
  }

  send(res, 404, { message: `Cannot ${method} ${path}`, error: 'Not Found', statusCode: 404 });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`preview api on http://127.0.0.1:${PORT}`);
});
