'use client';
import { useSelector, useDispatch } from 'react-redux';

export default function DebugReduxTest() {
    const state = useSelector((state) => state);
    const dispatch = useDispatch();
    return (
        <div style={{ padding: 32 }}>
            <h2>Redux Debug Test</h2>
            <button onClick={() => dispatch({ type: 'TEST_ACTION' })}>
                Dispatch TEST_ACTION
            </button>
            <pre style={{ background: '#222', color: '#fff', padding: 16, borderRadius: 8 }}>
                {JSON.stringify(state, null, 2)}
            </pre>
        </div>
    );
} 