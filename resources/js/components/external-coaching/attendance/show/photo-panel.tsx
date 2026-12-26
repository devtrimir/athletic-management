import { Camera, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/dates';
import { fileSizeLabel } from '@/lib/utils';
import { Detail } from './detail';
import { Panel } from './panel';
import type { AttendanceDetails } from './types';

const PHOTO_SOURCE_LABELS: Record<string, string> = {
    camera: 'Captured from camera',
    upload: 'Uploaded from device',
};

/** The photo the coach sent as proof, with the details of the file. */
export function PhotoPanel({ attendance }: { attendance: AttendanceDetails }) {
    const { t } = useTranslation();
    const { photo } = attendance;

    return (
        <Panel
            wide
            icon={Camera}
            title={t('Proof photo')}
            description={photo?.name ?? t('No file attached')}
        >
            <div className="grid lg:grid-cols-[minmax(280px,420px)_minmax(0,1fr)]">
                {photo ? (
                    <>
                        <a
                            href={photo.preview_url}
                            target="_blank"
                            rel="noreferrer"
                            className="block"
                        >
                            <img
                                src={photo.preview_url}
                                alt={photo.name ?? t('Proof photo')}
                                className="aspect-[4/3] w-full object-cover"
                            />
                        </a>
                        <FileDetails attendance={attendance} photo={photo} />
                    </>
                ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-muted text-sm text-muted-foreground">
                        {t('No proof photo')}
                    </div>
                )}
            </div>
        </Panel>
    );
}

function FileDetails({
    attendance,
    photo,
}: {
    attendance: AttendanceDetails;
    photo: NonNullable<AttendanceDetails['photo']>;
}) {
    const { t } = useTranslation();
    const {
        submitted_photo_width: width,
        submitted_photo_height: height,
        submitted_photo_source: source,
    } = attendance;
    const sourceLabel = PHOTO_SOURCE_LABELS[source ?? ''];

    return (
        <dl className="grid content-start gap-3 border-t p-4 text-sm sm:grid-cols-2 lg:border-t-0 lg:border-l">
            <Detail label={t('File name')} value={photo.name ?? '-'} />
            <Detail
                label={t('File type')}
                value={attendance.submitted_photo_mime_type ?? '-'}
            />
            <Detail
                label={t('File size')}
                value={
                    fileSizeLabel(attendance.submitted_photo_size_bytes) ?? '-'
                }
            />
            <Detail
                label={t('Photo source')}
                value={sourceLabel ? t(sourceLabel) : '-'}
            />
            <Detail
                label={t('Image dimensions')}
                value={width && height ? `${width} x ${height}px` : '-'}
            />
            <Detail
                label={t('Uploaded at')}
                value={formatDateTime(
                    attendance.submitted_photo_uploaded_at,
                    '-',
                )}
            />
            <div className="sm:col-span-2">
                <Button asChild variant="outline" size="sm">
                    <a href={photo.download_url}>
                        <Download className="size-4" />
                        {t('Download')}
                    </a>
                </Button>
            </div>
        </dl>
    );
}
