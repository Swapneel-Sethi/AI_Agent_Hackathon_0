import { Suspense } from 'react';
import AgentWorkspace from './AgentWorkspace';

export default function AgentPage() {
  return (
    <main>
      <Suspense fallback={<div className="wrap" style={{ padding: '60px 22px' }}>Opening case file…</div>}>
        <AgentWorkspace />
      </Suspense>
    </main>
  );
}
