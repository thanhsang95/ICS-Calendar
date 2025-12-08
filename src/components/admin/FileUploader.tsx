import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { parseICSFile } from '../../lib/icsParser';
import { useEvents, useMetadata, useUI } from '../../lib/AppContext';
import { useToast } from '../../lib/ToastContext';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';

export function FileUploader() {
  const { setEvents } = useEvents();
  const { metadata, setMetadata } = useMetadata();
  const { ui, setUploading, setError } = useUI();
  const { showToast } = useToast();

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploading(true);
      setError(null);

      try {
        const content = await file.text();
        const result = parseICSFile(content, metadata.domain);

        if (result.success && result.events) {
          setEvents(result.events);

          // Update metadata if provided
          if (result.metadata) {
            setMetadata({
              ...metadata,
              ...result.metadata,
            });
          }

          setError(null);
          showToast(`Successfully imported ${result.events.length} events`, 'success');
        } else {
          const errorMsg = result.error || 'Failed to parse ICS file';
          setError(errorMsg);
          showToast(errorMsg, 'error');
        }
      } catch (error) {
        const errorMsg = `Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`;
        setError(errorMsg);
        showToast(errorMsg, 'error');
      } finally {
        setUploading(false);
      }
    },
    [metadata, setEvents, setMetadata, setUploading, setError]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      accept: {
        'text/calendar': ['.ics'],
      },
      maxFiles: 1,
      multiple: false,
    });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-colors duration-200
          ${
            isDragActive
              ? 'border-blue-500 bg-blue-50'
              : isDragReject
                ? 'border-red-500 bg-red-50'
                : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
          }
        `}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center space-y-4">
          {ui.isUploading ? (
            <>
              <LoadingSpinner size="lg" />
              <div>
                <p className="text-lg font-medium text-gray-700">
                  Parsing ICS file...
                </p>
              </div>
            </>
          ) : isDragReject ? (
            <>
              <AlertCircle className="w-12 h-12 text-red-500" />
              <div>
                <p className="text-lg font-medium text-red-700">
                  Invalid file type
                </p>
                <p className="text-sm text-red-600">
                  Please upload a valid .ics file
                </p>
              </div>
            </>
          ) : isDragActive ? (
            <>
              <Upload className="w-12 h-12 text-blue-500 animate-bounce" />
              <div>
                <p className="text-lg font-medium text-blue-700">
                  Drop your ICS file here
                </p>
              </div>
            </>
          ) : (
            <>
              <FileText className="w-12 h-12 text-gray-400" />
              <div>
                <p className="text-lg font-medium text-gray-700">
                  Drag and drop an ICS file here
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  or click to browse your files
                </p>
              </div>
              <Button variant="outline" size="sm" type="button">
                Choose File
              </Button>
              <p className="text-xs text-gray-400">Supported: .ics files</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
