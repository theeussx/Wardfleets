import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useRecordAction({ records, onCreate, onEdit, loading }) {
  const [params, setParams] = useSearchParams();
  const create = params.get('novo') === '1';
  const editId = params.get('editar');
  const handledAction = useRef(null);

  useEffect(() => {
    const action = create ? 'new' : editId;
    if (!action) {
      handledAction.current = null;
      return;
    }
    if (handledAction.current === action || (!create && (!onEdit || loading))) return;
    handledAction.current = action;

    if (create) {
      onCreate();
    } else {
      const record = records.find(({ id }) => String(id) === editId);
      if (record) onEdit(record);
    }
    const next = new URLSearchParams(params);
    next.delete('novo');
    next.delete('editar');
    setParams(next, { replace: true });
  }, [create, editId, loading, onCreate, onEdit, params, records, setParams]);
}
