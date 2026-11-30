import { getActivityMeta, renderActivitySentence, TONE_ICON_CLASSES } from '../../lib/activityTypes';
import { formatRelative } from '../../lib/format';
import DataListRow from '../DataListRow';

export default function ActivityItem({ activity }) {
    const meta = getActivityMeta(activity?.type);
    const Icon = meta.icon;
    const toneClasses = TONE_ICON_CLASSES[meta.tone] ?? TONE_ICON_CLASSES.neutral;

    return (
        <DataListRow
            actions={
                <span className="text-xs text-ink-faint whitespace-nowrap">
                    {formatRelative(activity?.at)}
                </span>
            }
        >
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toneClasses}`}
                    aria-hidden="true"
                >
                    <Icon className="h-4 w-4" />
                </span>
                <p className="min-w-0 text-sm text-ink-muted leading-snug">
                    {renderActivitySentence({
                        type: activity?.type,
                        customer: activity?.customer,
                        video: activity?.video,
                    })}
                </p>
            </div>
        </DataListRow>
    );
}
