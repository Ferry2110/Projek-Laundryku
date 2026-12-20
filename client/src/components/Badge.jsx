import { LABEL_PENGERJAAN, LABEL_PENGAMBILAN } from '../util';

export default function Badge({ status, jenis = 'pengerjaan' }) {
  const label = jenis === 'pengerjaan' ? LABEL_PENGERJAAN[status] : LABEL_PENGAMBILAN[status];
  return <span className={'badge badge-' + status}>{label || status}</span>;
}
