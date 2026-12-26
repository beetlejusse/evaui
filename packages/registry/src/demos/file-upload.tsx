"use client";

import { cn } from "@/lib/utils";
import { Attachment01Icon, Image01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadError,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadList,
  type FileUploadRejectReason,
  FileUploadTrigger,
} from "@/components/ui/file-upload";

import { panel } from "./scene";
import type { DemoMap } from "./types";

function FileUploadDemo() {
  return (
    <FileUpload multiple maxFiles={5} className="max-w-md">
      <FileUploadDropzone>
        <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <HugeiconsIcon icon={Upload04Icon} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="font-medium">Drop files here or click to browse</span>
        <span className="text-muted-foreground text-xs">Up to 5 files of any type</span>
      </FileUploadDropzone>
      <FileUploadError />
      <FileUploadList />
    </FileUpload>
  );
}

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

/** The default messages name the limits; these say the same in the words of the page. */
const reasons: Record<FileUploadRejectReason, string> = {
  type: "is not an image. Choose a PNG, JPEG, WebP, or GIF.",
  size: "is larger than 2\u00a0MB. Resize it or choose a smaller photo.",
  count: "did not fit: a product has at most 4 photos. Remove one to add another.",
};

function FileUploadImagesDemo() {
  const [files, setFiles] = React.useState<File[]>([]);

  return (
    <FileUpload
      value={files}
      onValueChange={setFiles}
      accept="image/*"
      multiple
      maxFiles={4}
      maxSize={MAX_IMAGE_SIZE}
      className="max-w-md"
    >
      <FileUploadDropzone>
        <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <HugeiconsIcon icon={Image01Icon} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="font-medium">Add product photos</span>
        <span className="text-muted-foreground text-xs">Up to 4 images, 2&nbsp;MB each</span>
      </FileUploadDropzone>
      <FileUploadError formatMessage={(file, reason) => `${file.name} ${reasons[reason]}`} />
      <FileUploadList className="@lg:grid-cols-2">
        {files.map((file) => (
          <FileUploadItem key={`${file.name}-${file.size}-${file.lastModified}`} file={file}>
            <FileUploadItemDelete />
          </FileUploadItem>
        ))}
      </FileUploadList>
    </FileUpload>
  );
}

function FileUploadTriggerDemo() {
  return (
    <div className={cn(panel, "max-w-md text-sm")}>
      <p className="border-b px-5 py-3">
        <span className="text-muted-foreground">To</span> Maya Chen
      </p>
      <p className="px-5 pt-4 pb-10 leading-relaxed">
        The signed copy is attached. Thank you for waiting while we found a scanner that works.
      </p>
      <div className="border-t p-4">
        <FileUpload
          multiple
          accept=".pdf,.doc,.docx,text/plain"
          maxSize={10 * 1024 * 1024}
          name="attachments"
          className="max-w-sm"
        >
          <div className="flex flex-wrap items-center gap-3">
            <FileUploadTrigger asChild>
              <Button variant="outline">
                <HugeiconsIcon icon={Attachment01Icon} strokeWidth={2} aria-hidden="true" />
                Attach files
              </Button>
            </FileUploadTrigger>
            <span className="text-muted-foreground text-xs">
              PDF, Word, or text up to 10&nbsp;MB
            </span>
          </div>
          <FileUploadError />
          <FileUploadList />
        </FileUpload>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "file-upload": FileUploadDemo,
  "file-upload-images": FileUploadImagesDemo,
  "file-upload-trigger": FileUploadTriggerDemo,
};

export default demos;
