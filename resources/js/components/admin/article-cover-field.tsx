import { PhotoDropzone, useImagePicker } from '@/components/admin/photo-ui';
import { uploadUrl } from '@/lib/utils';

/** The optional picture of a news article: pick or drop a new one, or take the saved one off. */
export function ArticleCoverField({
    picker,
    savedPath,
    removed,
    onRemovedChange,
    error,
}: {
    picker: ReturnType<typeof useImagePicker>;
    savedPath?: string | null;
    removed: boolean;
    onRemovedChange: (removed: boolean) => void;
    error?: string;
}) {
    const showSaved = !!savedPath && !removed;

    return (
        <div>
            <span className="mb-1.5 block text-[12.5px] font-semibold text-[#071437]">
                Cover Picture (optional)
            </span>
            <PhotoDropzone
                picker={picker}
                currentUrl={showSaved ? uploadUrl(savedPath) : undefined}
                optional
            />
            <div className="mt-1.5 flex gap-4 text-[12px] font-semibold">
                {picker.image && (
                    <button
                        type="button"
                        onClick={picker.clear}
                        className="cursor-pointer text-[#78829D] hover:text-[#071437]"
                    >
                        Discard new picture
                    </button>
                )}
                {!picker.image && showSaved && (
                    <button
                        type="button"
                        onClick={() => onRemovedChange(true)}
                        className="cursor-pointer text-[#F8285A] hover:underline"
                    >
                        Remove picture
                    </button>
                )}
                {!picker.image && savedPath && removed && (
                    <button
                        type="button"
                        onClick={() => onRemovedChange(false)}
                        className="cursor-pointer text-[#1B84FF] hover:underline"
                    >
                        Keep the current picture
                    </button>
                )}
            </div>
            {error && (
                <p className="mt-1 text-[11.5px] text-[#F8285A]">{error}</p>
            )}
        </div>
    );
}
