import type {
  BlobUploadResponse,
  FunctionExecutionResult,
  QueueEnqueueResponse,
  SqlCreateOrderResponse,
  SqlOrderAuditRow,
  TimerRunResponse,
} from '../types/azureFunctions';

export const DEFAULT_FUNCTION_BASE_URL =
  'https://func-ecommerce-srv-dev-dtcxg0gsf9gbcjfr.centralindia-01.azurewebsites.net/api';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parseResponseBody<T>(rawText: string): { isPlainText: boolean; parsed: T | string } {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return { isPlainText: false, parsed: JSON.parse(trimmed) as T };
    } catch {
      return { isPlainText: true, parsed: rawText };
    }
  }
  return { isPlainText: true, parsed: rawText };
}

async function executeRequest<T>(
  baseUrl: string,
  route: string,
  options: RequestInit,
  mockFactory: () => T | string,
  useMock: boolean
): Promise<FunctionExecutionResult<T>> {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const cleanRoute = route.startsWith('/') ? route : `/${route}`;
  const fullUrl = `${cleanBase}${cleanRoute}`;
  const start = performance.now();

  if (useMock) {
    await sleep(350);
    const mockValue = mockFactory();
    return {
      status: options.method === 'POST' ? 202 : 200,
      durationMs: Math.round(performance.now() - start),
      endpoint: fullUrl,
      timestamp: new Date().toLocaleTimeString(),
      isPlainText: typeof mockValue === 'string',
      data: mockValue,
    };
  }

  // No custom x-functions-key header sent for Anonymous endpoints
  const response = await fetch(fullUrl, options);
  const rawText = await response.text();
  const { isPlainText, parsed } = parseResponseBody<T>(rawText);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${rawText || response.statusText}`);
  }

  return {
    status: response.status,
    durationMs: Math.round(performance.now() - start),
    endpoint: fullUrl,
    timestamp: new Date().toLocaleTimeString(),
    isPlainText,
    data: parsed,
  };
}

// 1. HTTP Trigger (Anonymous GET - Plain Text or JSON)
export const callHelloHttpTrigger = (
  baseUrl: string,
  routePath: string,
  nameParam: string,
  useMock: boolean
) => {
  const cleanRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const query = nameParam.trim() ? `?name=${encodeURIComponent(nameParam.trim())}` : '';

  return executeRequest<string>(
    baseUrl,
    `${cleanRoute}${query}`,
    { method: 'GET' },
    () =>
      nameParam.trim()
        ? `Hello, ${nameParam.trim()}! Welcome to Azure Functions! Running from Microsoft Azure Portal`
        : 'Welcome to Azure Functions! Running from Microsoft Azure Portal',
    useMock
  );
};

// 2. Timer Trigger (Scheduled CRON Demo)
export const callTimerTriggerDemo = (
  baseUrl: string,
  routePath: string,
  useMock: boolean
) =>
  executeRequest<TimerRunResponse>(
    baseUrl,
    routePath,
    { method: 'GET' },
    () => ({
      functionName: 'CleanupOrdersTimer',
      triggerType: 'TimerTrigger (NCRONTAB)',
      cronSchedule: '0 */5 * * * *',
      executedAtUtc: new Date().toISOString(),
      message: 'Timer executed on schedule. Singleton blob lease verified.',
    }),
    useMock
  );

// 3. Queue Trigger (Async Order Fulfillment)
export const callQueueOrderTrigger = (
  baseUrl: string,
  customerEmail: string,
  productTitle: string,
  useMock: boolean
) =>
  executeRequest<QueueEnqueueResponse>(
    baseUrl,
    '/orders/enqueue',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerEmail, productTitle }),
    },
    () => ({
      messageId: crypto.randomUUID(),
      queueName: 'order-processing-queue',
      orderId: Math.floor(1000 + Math.random() * 9000),
      customerEmail,
      status: 'Queued',
    }),
    useMock
  );

// 4. Blob Trigger (File Upload)
export const callBlobUploadTrigger = (
  baseUrl: string,
  file: File,
  containerName: string,
  useMock: boolean
) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('containerName', containerName);

  return executeRequest<BlobUploadResponse>(
    baseUrl,
    '/storage/upload-blob',
    {
      method: 'POST',
      body: formData,
    },
    () => ({
      blobName: file.name,
      containerName,
      sizeBytes: file.size,
      triggerStatus: 'BlobTrigger fired automatically on upload',
    }),
    useMock
  );
};

// 5. Azure SQL Read
export const callSqlReadTrigger = (baseUrl: string, useMock: boolean) =>
  executeRequest<SqlOrderAuditRow[]>(
    baseUrl,
    '/sql/orders-audit',
    { method: 'GET' },
    () => [
      {
        orderId: 1042,
        customerEmail: 'rohan.sharma@example.com',
        productName: 'Mechanical Keyboard',
        totalAmount: 4500,
        status: 'Confirmed',
        auditMessage: 'Processed via QueueTrigger worker',
      },
      {
        orderId: 1043,
        customerEmail: 'priya.patil@example.com',
        productName: '27-inch 4K Monitor',
        totalAmount: 24999,
        status: 'Pending',
        auditMessage: 'Awaiting background worker',
      },
    ],
    useMock
  );

// 6. Azure SQL Write
export const callSqlWriteTrigger = (
  baseUrl: string,
  customerEmail: string,
  productName: string,
  totalAmount: number,
  useMock: boolean
) =>
  executeRequest<SqlCreateOrderResponse>(
    baseUrl,
    '/sql/create-order',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerEmail, productName, totalAmount }),
    },
    () => ({
      insertedOrderId: Math.floor(1045 + Math.random() * 500),
      rowsAffected: 1,
      status: 'Committed to Azure SQL Database',
    }),
    useMock
  );