import { getActivityMeta } from '../../lib/activityTypes';
import Badge from '../Badge';

export default function ActivityTypeBadge({ type, className = '' }) {
    const meta = getActivityMeta(type);
    const Icon = meta.icon;

    return (
        <Badge tone={meta.tone} className={className}>
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
        </Badge>
    );
}
