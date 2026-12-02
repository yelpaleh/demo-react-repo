import { useState } from 'react';
import {
  callBlobUploadTrigger,
  callHelloHttpTrigger,
  callQueueOrderTrigger,
  callSqlReadTrigger,
  callSqlWriteTrigger,
  callTimerTriggerDemo,
  DEFAULT_FUNCTION_BASE_URL,
} from '../services/azureFunctionApi';
import type { FunctionExecutionResult, SqlOrderAuditRow } from '../types/azureFunctions';

const cardStyle: React.CSSProperties = {
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  padding: '18px',
  backgroundColor: '#FFFFFF',
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: '12px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '8px 10px',
  borderRadius: '6px',
  border: '1px solid #CBD5E1',
  fontSize: '13px',
  marginTop: '4px',
};

const labelStyle: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  color: '#334155',
  display: 'block',
};

const buttonStyle = (bg = '#0078D4'): React.CSSProperties => ({
  backgroundColor: bg,
  color: '#FFFFFF',
  border: 'none',
  padding: '9px 14px',
  borderRadius: '6px',
  fontWeight: 600,
  fontSize: '13px',
  cursor: 'pointer',
});

function Badge({ text, bg, color }: { text: string; bg: string; color: string }) {
  return (
    <span
      style={{
        backgroundColor: bg,
        color,
        padding: '3px 8px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 700,
      }}
    >
      {text}
    </span>
  );
}

function ResultConsole({
  result,
  error,
}: {
  result: FunctionExecutionResult | null;
  error: string | null;
}) {
  if (!result && !error) return null;

  return (
    <div
      style={{
        backgroundColor: error ? '#FEF2F2' : '#0F172A',
        color: error ? '#991B1B' : '#E2E8F0',
        border: error ? '1px solid #FECACA' : '1px solid #1E293B',
        borderRadius: '6px',
        padding: '10px 12px',
        fontSize: '12px',
        fontFamily: 'Consolas, monospace',
        overflowX: 'auto',
      }}
    >
      {error ? (
        <div>Error: {error}</div>
      ) : (
        result && (
          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '6px',
                color: '#38BDF8',
                fontWeight: 600,
              }}
            >
              <span>
                HTTP {result.status} • {result.durationMs} ms •{' '}
                {result.isPlainText ? 'text/plain' : 'application/json'}
              </span>
              <span>{result.timestamp}</span>
            </div>
            {result.isPlainText ? (
              <div style={{ color: '#4ADE80', fontSize: '13px', fontWeight: 600 }}>
                {String(result.data)}
              </div>
            ) : (
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {JSON.stringify(result.data, null, 2)}
              </pre>
            )}
          </>
        )
      )}
    </div>
  );
}

export default function AzureFunctionsDemo() {
  const [baseUrl, setBaseUrl] = useState<string>(DEFAULT_FUNCTION_BASE_URL);
  const [useMock, setUseMock] = useState<boolean>(false);

  // 1. Top Card 1: HTTP Trigger (Anonymous)
  const [httpRoute, setHttpRoute] = useState<string>('/HelloFunction');
  const [httpNameParam, setHttpNameParam] = useState<string>('');
  const [httpRes, setHttpRes] = useState<FunctionExecutionResult | null>(null);
  const [httpErr, setHttpErr] = useState<string | null>(null);
  const [httpLoading, setHttpLoading] = useState(false);

  // 2. Top Card 2: Timer Trigger
  const [timerRoute, setTimerRoute] = useState<string>('/TimerTrigger');
  const [timerRes, setTimerRes] = useState<FunctionExecutionResult | null>(null);
  const [timerErr, setTimerErr] = useState<string | null>(null);
  const [timerLoading, setTimerLoading] = useState(false);

  // 3. Queue Trigger
  const [queueEmail, setQueueEmail] = useState<string>('student@kihash.com');
  const [queueProduct, setQueueProduct] = useState<string>('Mechanical Keyboard');
  const [queueRes, setQueueRes] = useState<FunctionExecutionResult | null>(null);
  const [queueErr, setQueueErr] = useState<string | null>(null);
  const [queueLoading, setQueueLoading] = useState(false);

  // 4. Blob Trigger
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [containerName, setContainerName] = useState<string>('product-images');
  const [blobRes, setBlobRes] = useState<FunctionExecutionResult | null>(null);
  const [blobErr, setBlobErr] = useState<string | null>(null);
  const [blobLoading, setBlobLoading] = useState(false);

  // 5. SQL Read
  const [sqlRows, setSqlRows] = useState<SqlOrderAuditRow[]>([]);
  const [sqlReadMeta, setSqlReadMeta] = useState<string>('');
  const [sqlReadErr, setSqlReadErr] = useState<string | null>(null);
  const [sqlReadLoading, setSqlReadLoading] = useState(false);

  // 6. SQL Write
  const [sqlEmail, setSqlEmail] = useState<string>('customer@cloudmart.in');
  const [sqlProduct, setSqlProduct] = useState<string>('27-inch 4K Monitor');
  const [sqlAmount, setSqlAmount] = useState<number>(24999);
  const [sqlWriteRes, setSqlWriteRes] = useState<FunctionExecutionResult | null>(null);
  const [sqlWriteErr, setSqlWriteErr] = useState<string | null>(null);
  const [sqlWriteLoading, setSqlWriteLoading] = useState(false);

  const handleHttpTrigger = async () => {
    setHttpLoading(true);
    setHttpErr(null);
    try {
      setHttpRes(await callHelloHttpTrigger(baseUrl, httpRoute, httpNameParam, useMock));
    } catch (e) {
      setHttpErr(e instanceof Error ? e.message : 'HTTP Trigger call failed');
    } finally {
      setHttpLoading(false);
    }
  };

  const handleTimerTrigger = async () => {
    setTimerLoading(true);
    setTimerErr(null);
    try {
      // Uses mock output by default unless user switches or points to an admin HTTP wrapper
      setTimerRes(await callTimerTriggerDemo(baseUrl, timerRoute, true));
    } catch (e) {
      setTimerErr(e instanceof Error ? e.message : 'Timer check failed');
    } finally {
      setTimerLoading(false);
    }
  };

  const handleQueueDemo = async () => {
    setQueueLoading(true);
    setQueueErr(null);
    try {
      setQueueRes(await callQueueOrderTrigger(baseUrl, queueEmail, queueProduct, useMock));
    } catch (e) {
      setQueueErr(e instanceof Error ? e.message : 'Queue request failed');
    } finally {
      setQueueLoading(false);
    }
  };

  const handleBlobDemo = async () => {
    if (!selectedFile) {
      setBlobErr('Please select a file first.');
      return;
    }
    setBlobLoading(true);
    setBlobErr(null);
    try {
      setBlobRes(await callBlobUploadTrigger(baseUrl, selectedFile, containerName, useMock));
    } catch (e) {
      setBlobErr(e instanceof Error ? e.message : 'Blob upload failed');
    } finally {
      setBlobLoading(false);
    }
  };

  const handleSqlReadDemo = async () => {
    setSqlReadLoading(true);
    setSqlReadErr(null);
    try {
      const res = await callSqlReadTrigger(baseUrl, useMock);
      if (Array.isArray(res.data)) {
        setSqlRows(res.data);
        setSqlReadMeta(`HTTP ${res.status} • ${res.durationMs} ms • ${res.data.length} rows`);
      }
    } catch (e) {
      setSqlReadErr(e instanceof Error ? e.message : 'SQL read failed');
    } finally {
      setSqlReadLoading(false);
    }
  };

  const handleSqlWriteDemo = async () => {
    setSqlWriteLoading(true);
    setSqlWriteErr(null);
    try {
      setSqlWriteRes(await callSqlWriteTrigger(baseUrl, sqlEmail, sqlProduct, sqlAmount, useMock));
    } catch (e) {
      setSqlWriteErr(e instanceof Error ? e.message : 'SQL insert failed');
    } finally {
      setSqlWriteLoading(false);
    }
  };

  return (
    <div>
      {/* Top Base URL & Mode Bar */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #CBD5E1',
          borderRadius: '10px',
          padding: '14px 18px',
          marginBottom: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ flex: '1 1 460px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#0F2C59', marginBottom: '4px' }}>
            FUNCTION APP BASE URL (Anonymous • No Function Key Required)
          </div>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            style={{ ...inputStyle, marginTop: 0, fontFamily: 'Consolas, monospace' }}
          />
        </div>

        <button
          onClick={() => setUseMock((prev) => !prev)}
          style={{
            backgroundColor: useMock ? '#FEF3C7' : '#DCFCE7',
            color: useMock ? '#92400E' : '#166534',
            border: `1px solid ${useMock ? '#F59E0B' : '#22C55E'}`,
            padding: '8px 14px',
            borderRadius: '20px',
            fontWeight: 700,
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          {useMock ? '🧪 Mock Mode' : '🟢 Live Azure Endpoint'}
        </button>
      </div>

      {/* TOP ROW: 2 Simple Cards (HTTP Trigger + Timer Trigger) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
          gap: '20px',
          marginBottom: '20px',
        }}
      >
        {/* Card 1: HTTP Trigger */}
        <div style={{ ...cardStyle, borderTop: '4px solid #0078D4' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge text="1. HTTP TRIGGER (ANONYMOUS)" bg="#DBEAFE" color="#1E40AF" />
              <code style={{ fontSize: '11px', color: '#64748B' }}>GET {httpRoute}</code>
            </div>
            <h3 style={{ margin: '10px 0 4px', color: '#0F2C59', fontSize: '17px' }}>
              HelloFunction — Direct HTTP Endpoint
            </h3>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748B' }}>
              Calls your Azure Function directly via browser <code>GET</code> (supports plain text or JSON).
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <label style={labelStyle}>
              Function Route
              <input
                type="text"
                value={httpRoute}
                onChange={(e) => setHttpRoute(e.target.value)}
                style={{ ...inputStyle, fontFamily: 'Consolas, monospace' }}
              />
            </label>
            <label style={labelStyle}>
              Query Param (?name=) — Optional
              <input
                type="text"
                value={httpNameParam}
                onChange={(e) => setHttpNameParam(e.target.value)}
                placeholder="Leave blank for default"
                style={inputStyle}
              />
            </label>
          </div>

          <button onClick={handleHttpTrigger} disabled={httpLoading} style={buttonStyle('#0078D4')}>
            {httpLoading ? 'Calling Azure Function...' : '▶ Call HTTP Trigger'}
          </button>
          <ResultConsole result={httpRes} error={httpErr} />
        </div>

        {/* Card 2: Timer Trigger */}
        <div style={{ ...cardStyle, borderTop: '4px solid #EA580C' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge text="2. TIMER TRIGGER (SCHEDULED)" bg="#FFEDD5" color="#9A3412" />
              <code style={{ fontSize: '11px', color: '#64748B' }}>CRON: 0 */5 * * * *</code>
            </div>
            <h3 style={{ margin: '10px 0 4px', color: '#0F2C59', fontSize: '17px' }}>
              Scheduled Background Job (NCRONTAB)
            </h3>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748B' }}>
              Fires automatically on a timer without any HTTP call. Click below to simulate a scheduled tick.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <label style={labelStyle}>
              Schedule (6-field NCRONTAB)
              <input
                type="text"
                value="0 */5 * * * * (Every 5 mins)"
                readOnly
                style={{ ...inputStyle, backgroundColor: '#F8FAFC', color: '#475569' }}
              />
            </label>
            <label style={labelStyle}>
              Admin Route (Optional)
              <input
                type="text"
                value={timerRoute}
                onChange={(e) => setTimerRoute(e.target.value)}
                style={{ ...inputStyle, fontFamily: 'Consolas, monospace' }}
              />
            </label>
          </div>

          <button onClick={handleTimerTrigger} disabled={timerLoading} style={buttonStyle('#EA580C')}>
            {timerLoading ? 'Running Timer Demo...' : '⏱️ Simulate Timer Execution'}
          </button>
          <ResultConsole result={timerRes} error={timerErr} />
        </div>
      </div>

      {/* BOTTOM GRID: Queue, Blob, Azure SQL Read & Write */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
          gap: '20px',
        }}
      >
        {/* 3. Queue Trigger */}
        <div style={cardStyle}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge text="3. QUEUE TRIGGER (ASYNC)" bg="#F3E8FF" color="#6B21A8" />
              <code style={{ fontSize: '11px', color: '#64748B' }}>POST /orders/enqueue</code>
            </div>
            <h3 style={{ margin: '10px 0 4px', color: '#0F2C59', fontSize: '16px' }}>
              Async Order Processing Queue
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <label style={labelStyle}>
              Customer Email
              <input
                type="email"
                value={queueEmail}
                onChange={(e) => setQueueEmail(e.target.value)}
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              Product
              <input
                type="text"
                value={queueProduct}
                onChange={(e) => setQueueProduct(e.target.value)}
                style={inputStyle}
              />
            </label>
          </div>

          <button onClick={handleQueueDemo} disabled={queueLoading} style={buttonStyle('#7C3AED')}>
            {queueLoading ? 'Enqueuing...' : '📨 Push to Storage Queue'}
          </button>
          <ResultConsole result={queueRes} error={queueErr} />
        </div>

        {/* 4. Blob Trigger */}
        <div style={cardStyle}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge text="4. BLOB TRIGGER" bg="#CCFBF1" color="#115E59" />
              <code style={{ fontSize: '11px', color: '#64748B' }}>POST /storage/upload-blob</code>
            </div>
            <h3 style={{ margin: '10px 0 4px', color: '#0F2C59', fontSize: '16px' }}>
              File Upload to Blob Storage
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <label style={labelStyle}>
              Container
              <select
                value={containerName}
                onChange={(e) => setContainerName(e.target.value)}
                style={inputStyle}
              >
                <option value="product-images">product-images</option>
                <option value="catalog-imports">catalog-imports</option>
              </select>
            </label>
            <label style={labelStyle}>
              File
              <input
                type="file"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                style={{ ...inputStyle, padding: '5px' }}
              />
            </label>
          </div>

          <button onClick={handleBlobDemo} disabled={blobLoading} style={buttonStyle('#0D9488')}>
            {blobLoading ? 'Uploading...' : '☁️ Upload & Fire Blob Trigger'}
          </button>
          <ResultConsole result={blobRes} error={blobErr} />
        </div>

        {/* 5. Azure SQL Read */}
       { /*<div style={cardStyle}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge text="5. AZURE SQL READ" bg="#E0F2FE" color="#0369A1" />
              <code style={{ fontSize: '11px', color: '#64748B' }}>GET /sql/orders-audit</code>
            </div>
            <h3 style={{ margin: '10px 0 4px', color: '#0F2C59', fontSize: '16px' }}>
              Read Orders & Audit Logs
            </h3>
          </div>

          <button onClick={handleSqlReadDemo} disabled={sqlReadLoading} style={buttonStyle('#0284C7')}>
            {sqlReadLoading ? 'Querying Azure SQL...' : '🗄️ Fetch Azure SQL Records'}
          </button>

          {sqlReadErr && <ResultConsole result={null} error={sqlReadErr} />}

          {sqlRows.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0369A1', marginBottom: '6px' }}>
                {sqlReadMeta}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', textAlign: 'left' }}>
                    <th style={{ padding: '6px 8px', borderBottom: '1px solid #CBD5E1' }}>Order</th>
                    <th style={{ padding: '6px 8px', borderBottom: '1px solid #CBD5E1' }}>Customer</th>
                    <th style={{ padding: '6px 8px', borderBottom: '1px solid #CBD5E1' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sqlRows.map((row) => (
                    <tr key={row.orderId}>
                      <td style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0', fontWeight: 600 }}>
                        #{row.orderId}
                      </td>
                      <td style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0' }}>
                        {row.customerEmail}
                      </td>
                      <td style={{ padding: '6px 8px', borderBottom: '1px solid #E2E8F0' }}>
                        {row.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>*/}

        {/* 6. Azure SQL Write */}
       {/* <div style={cardStyle}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge text="6. AZURE SQL WRITE" bg="#DCFCE7" color="#166534" />
              <code style={{ fontSize: '11px', color: '#64748B' }}>POST /sql/create-order</code>
            </div>
            <h3 style={{ margin: '10px 0 4px', color: '#0F2C59', fontSize: '16px' }}>
              Insert Order into Azure SQL
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px', gap: '8px' }}>
            <label style={labelStyle}>
              Email
              <input
                type="email"
                value={sqlEmail}
                onChange={(e) => setSqlEmail(e.target.value)}
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              Product
              <input
                type="text"
                value={sqlProduct}
                onChange={(e) => setSqlProduct(e.target.value)}
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              Amount
              <input
                type="number"
                value={sqlAmount}
                onChange={(e) => setSqlAmount(Number(e.target.value))}
                style={inputStyle}
              />
            </label>
          </div>

          <button onClick={handleSqlWriteDemo} disabled={sqlWriteLoading} style={buttonStyle('#15803D')}>
            {sqlWriteLoading ? 'Inserting...' : '💾 Write Row to Azure SQL'}
          </button>
          <ResultConsole result={sqlWriteRes} error={sqlWriteErr} />
        </div> */}
      </div>
    </div>
  );
}