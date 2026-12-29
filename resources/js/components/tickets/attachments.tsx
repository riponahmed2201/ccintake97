/** Thumbnails of the pictures sent with a ticket message; each opens full size in a new tab. */
export function TicketAttachments({
    baseUrl,
    count,
}: {
    baseUrl: string;
    count: number;
}) {
    if (count === 0) return null;

    return (
        <div className="mt-3 flex flex-wrap gap-2.5">
            {Array.from({ length: count }, (_, index) => (
                <a
                    key={index}
                    href={`${baseUrl}/${index}`}
                    target="_blank"
                    rel="noreferrer"
                >
                    <img
                        src={`${baseUrl}/${index}`}
                        alt={`Attachment ${index + 1}`}
                        loading="lazy"
                        className="size-24 rounded-lg border border-[#DBDFE9] object-cover"
                    />
                </a>
            ))}
        </div>
    );
}
