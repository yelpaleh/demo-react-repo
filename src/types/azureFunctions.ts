export interface FunctionExecutionResult<T = unknown> {
  status: number;
  durationMs: number;
  endpoint: string;
  timestamp: string;
  isPlainText: boolean;
  data: T | string;
}

export interface TimerRunResponse {
  functionName: string;
  triggerType: string;
  cronSchedule: string;
  executedAtUtc: string;
  message: string;
}

export interface QueueEnqueueResponse {
  messageId: string;
  queueName: string;
  orderId: number;
  customerEmail: string;
  status: string;
}

export interface BlobUploadResponse {
  blobName: string;
  containerName: string;
  sizeBytes: number;
  triggerStatus: string;
}

export interface SqlOrderAuditRow {
  orderId: number;
  customerEmail: string;
  productName: string;
  totalAmount: number;
  status: string;
  auditMessage: string;
}

export interface SqlCreateOrderResponse {
  insertedOrderId: number;
  rowsAffected: number;
  status: string;
}