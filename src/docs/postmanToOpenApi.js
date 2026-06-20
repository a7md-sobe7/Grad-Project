const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

const collectionPath = path.resolve(process.cwd(), 'docs/postman/SOKON.postman_collection.json');
const jsonOut = path.resolve(process.cwd(), 'openapi.full.json');
const yamlOut = path.resolve(process.cwd(), 'openapi.full.yaml');

const collection = JSON.parse(fs.readFileSync(collectionPath, 'utf8'));

const tagDescriptions = {
  System: 'Health, Swagger, and raw OpenAPI utility endpoints.',
  Auth: 'Registration, login, token refresh, logout, email verification, and password reset.',
  Users: 'Current user profile and admin user management.',
  Apartments: 'Apartment listing, search, creation, update, and deletion.',
  Bookings: 'Student booking requests and owner booking responses.',
  Reviews: 'Apartment reviews.',
  Notifications: 'User notification inbox and read state.',
  Admin: 'Administrative moderation and announcements.',
  Analytics: 'Admin dashboard metrics.',
};

const schemas = {
  ApiSuccess: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      message: { type: 'string' },
      data: { type: 'object' },
      meta: { $ref: '#/components/schemas/PaginationMeta' },
    },
  },
  ApiError: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string' },
      errors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            field: { type: 'string' },
            message: { type: 'string' },
            value: {},
          },
        },
      },
    },
  },
  PaginationMeta: {
    type: 'object',
    properties: {
      page: { type: 'integer', example: 1 },
      limit: { type: 'integer', example: 20 },
      total: { type: 'integer', example: 100 },
      totalPages: { type: 'integer', example: 5 },
    },
  },
  Image: {
    type: 'object',
    properties: {
      url: { type: 'string' },
      publicId: { type: 'string' },
      storage: { type: 'string' },
    },
  },
  User: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      fullName: { type: 'string' },
      email: { type: 'string', format: 'email' },
      phone: { type: 'string' },
      role: { type: 'string', enum: ['student', 'owner', 'admin', 'super_admin'] },
      avatar: { $ref: '#/components/schemas/Image' },
      gender: { type: 'string', enum: ['male', 'female', 'other', 'prefer_not_to_say'] },
      university: { type: 'string' },
      faculty: { type: 'string' },
      isVerified: { type: 'boolean' },
      isBlocked: { type: 'boolean' },
      preferredLanguage: { type: 'string', enum: ['en', 'ar'] },
      lastLogin: { type: 'string', format: 'date-time' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  Apartment: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      ownerId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
      title: { type: 'string' },
      slug: { type: 'string' },
      description_ar: { type: 'string' },
      description_en: { type: 'string' },
      price: { type: 'number' },
      city: { type: 'string' },
      district: { type: 'string' },
      address: { type: 'string' },
      buildingNumber: { type: 'string' },
      unitNumber: { type: 'string' },
      latitude: { type: 'number' },
      longitude: { type: 'number' },
      apartmentType: { type: 'string', enum: ['studio', 'room', 'shared_room', 'apartment', 'bed'] },
      beds: { type: 'integer' },
      rooms: { type: 'integer' },
      bathrooms: { type: 'integer' },
      floor: { type: 'integer' },
      amenities: { type: 'array', items: { type: 'string' } },
      images: { type: 'array', items: { $ref: '#/components/schemas/Image' } },
      status: { type: 'string', enum: ['draft', 'pending_approval', 'published', 'rejected', 'removed'] },
      availability: { type: 'string', enum: ['available', 'reserved', 'rented', 'unavailable'] },
      isApproved: { type: 'boolean' },
      rejectionReason: { type: 'string' },
      averageRating: { type: 'number' },
      reviewCount: { type: 'integer' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  Booking: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      studentId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
      apartmentId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/Apartment' }] },
      ownerId: { type: 'string' },
      message: { type: 'string' },
      status: { type: 'string', enum: ['pending', 'accepted', 'rejected', 'cancelled', 'expired', 'completed'] },
      expiresAt: { type: 'string', format: 'date-time' },
      checkInDate: { type: 'string', format: 'date-time' },
      checkOutDate: { type: 'string', format: 'date-time' },
      cancellationReason: { type: 'string' },
      ownerResponseNote: { type: 'string' },
      respondedAt: { type: 'string', format: 'date-time' },
      completedAt: { type: 'string', format: 'date-time' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  Review: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      studentId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
      apartmentId: { type: 'string' },
      rating: { type: 'integer', minimum: 1, maximum: 5 },
      comment: { type: 'string' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  Notification: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      recipientId: { type: 'string' },
      title: { type: 'string' },
      body: { type: 'string' },
      type: {
        type: 'string',
        enum: [
          'booking_request',
          'booking_accepted',
          'booking_rejected',
          'account_approved',
          'listing_approved',
          'listing_rejected',
          'account_blocked',
          'announcement',
          'system',
        ],
      },
      isRead: { type: 'boolean' },
      metadata: { type: 'object' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  Announcement: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      title: { type: 'string' },
      content: { type: 'string' },
      audience: { type: 'string', enum: ['all', 'students', 'owners', 'admins'] },
      createdBy: { type: 'string' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
};

function toOperationId(method, name) {
  const words = name.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/);
  return method.toLowerCase() + words.map((word) => word[0].toUpperCase() + word.slice(1)).join('');
}

function inferType(value) {
  if (typeof value === 'boolean') return { type: 'boolean' };
  if (typeof value === 'number') return Number.isInteger(value) ? { type: 'integer' } : { type: 'number' };
  if (Array.isArray(value)) return { type: 'array', items: value.length ? inferType(value[0]) : {} };
  if (value && typeof value === 'object') return schemaFromObject(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) return { type: 'string', format: 'date' };
  return { type: 'string' };
}

function schemaFromObject(obj) {
  return {
    type: 'object',
    properties: Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, inferType(value)])),
  };
}

function contentTypeForRequest(request) {
  if (request.body?.mode === 'formdata') return 'multipart/form-data';
  return 'application/json';
}

function requestBodyFromPostman(request) {
  if (!request.body) return undefined;

  if (request.body.mode === 'raw' && request.body.raw) {
    let example;
    try {
      example = JSON.parse(request.body.raw);
    } catch (_error) {
      example = request.body.raw;
    }
    const schema = example && typeof example === 'object' && !Array.isArray(example)
      ? schemaFromObject(example)
      : { type: 'string' };
    return {
      required: true,
      content: {
        'application/json': {
          schema,
          example,
        },
      },
    };
  }

  if (request.body.mode === 'formdata') {
    const properties = {};
    const required = [];
    const example = {};
    for (const field of request.body.formdata || []) {
      if (field.type === 'file') {
        properties[field.key] = { type: 'string', format: 'binary' };
      } else {
        properties[field.key] = { type: 'string' };
        example[field.key] = field.value;
      }
      if (!['avatar'].includes(field.key)) required.push(field.key);
    }
    return {
      required: true,
      content: {
        'multipart/form-data': {
          schema: { type: 'object', properties, required },
          example,
        },
      },
    };
  }

  return undefined;
}

function normalizeUrl(rawUrl) {
  return rawUrl
    .replace('{{baseUrl}}', 'http://localhost:5000/api/v1')
    .replace('{{serverUrl}}', 'http://localhost:5000');
}

function pathTemplate(pathname) {
  return pathname.replace(/{{([^}]+)}}/g, '{$1}');
}

function pathParameters(pathname) {
  const matches = [...pathname.matchAll(/{{([^}]+)}}/g)];
  return matches.map((match) => ({
    name: match[1],
    in: 'path',
    required: true,
    schema: { type: 'string' },
  }));
}

function queryParameters(searchParams) {
  return [...searchParams.entries()].map(([name, value]) => ({
    name,
    in: 'query',
    required: false,
    schema: inferType(value),
    example: value,
  }));
}

function responseForRequest(request) {
  const status = request.method === 'POST' ? '201' : '200';
  return {
    [status]: {
      description: 'Successful operation',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ApiSuccess' },
        },
      },
    },
    400: {
      description: 'Bad request',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ApiError' },
        },
      },
    },
    401: {
      description: 'Authentication required or token invalid',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ApiError' },
        },
      },
    },
    403: {
      description: 'Forbidden',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ApiError' },
        },
      },
    },
    404: {
      description: 'Resource not found',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ApiError' },
        },
      },
    },
    422: {
      description: 'Validation failed',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ApiError' },
        },
      },
    },
  };
}

function addItem(paths, folderName, item) {
  const request = item.request;
  const method = request.method.toLowerCase();
  const url = new URL(normalizeUrl(typeof request.url === 'string' ? request.url : request.url.raw));
  const decodedPathname = decodeURIComponent(url.pathname);
  const pathName = pathTemplate(decodedPathname);
  const parameters = [...pathParameters(decodedPathname), ...queryParameters(url.searchParams)];
  const noAuth = request.auth?.type === 'noauth';
  const requestBody = requestBodyFromPostman(request);

  paths[pathName] = paths[pathName] || {};
  paths[pathName][method] = {
    tags: [folderName],
    summary: item.name,
    operationId: toOperationId(method, item.name),
    security: noAuth ? [] : [{ bearerAuth: [] }],
    parameters,
    responses: responseForRequest(request),
  };

  if (requestBody && !['get', 'delete'].includes(method)) {
    paths[pathName][method].requestBody = requestBody;
  }

  if (contentTypeForRequest(request) === 'multipart/form-data') {
    paths[pathName][method].description = 'Send this request as multipart/form-data. Do not manually set the Content-Type boundary.';
  }
}

const paths = {};

for (const folder of collection.item) {
  for (const item of folder.item || []) {
    addItem(paths, folder.name, item);
  }
}

const openApi = {
  openapi: '3.0.0',
  info: {
    title: 'SOKON Backend API',
    version: '1.0.0',
    description: collection.info.description,
  },
  servers: [{ url: 'http://localhost:5000' }],
  tags: collection.item.map((folder) => ({
    name: folder.name,
    description: tagDescriptions[folder.name] || `${folder.name} endpoints.`,
  })),
  paths,
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas,
  },
};

fs.writeFileSync(jsonOut, JSON.stringify(openApi, null, 2));
fs.writeFileSync(yamlOut, YAML.stringify(openApi));

console.log(`Full OpenAPI JSON written to ${jsonOut}`);
console.log(`Full OpenAPI YAML written to ${yamlOut}`);
