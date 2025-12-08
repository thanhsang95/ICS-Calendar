import { useState } from 'react';
import { Link as LinkIcon, Copy, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { useToast } from '../../lib/ToastContext';
import { generateICSContent } from '../../lib/icsGenerator';
import { useEvents, useMetadata } from '../../lib/AppContext';

export function LinkManager() {
  const { events } = useEvents();
  const { metadata } = useMetadata();
  const { showToast } = useToast();
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerateLink = () => {
    try {
      // Generate ICS content
      const icsContent = generateICSContent(events, metadata);

      // Create a blob and generate a temporary URL
      const blob = new Blob([icsContent], { type: 'text/calendar; charset=utf-8' });
      const url = URL.createObjectURL(blob);

      setGeneratedLink(url);
      showToast('ICS link generated successfully', 'success');
    } catch (error) {
      showToast('Failed to generate ICS link', 'error');
    }
  };

  const handleCopyLink = async () => {
    if (!generatedLink) return;

    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      showToast('Link copied to clipboard', 'success');

      // Reset copied state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      showToast('Failed to copy link', 'error');
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <LinkIcon className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-semibold text-gray-900">Public ICS Link</h3>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-6">
        Generate a public ICS link that can be subscribed to in calendar applications.
        Note: In the MVP, this generates a temporary local URL. Backend implementation required for persistent public links.
      </p>

      {!generatedLink ? (
        <div className="text-center py-8">
          <LinkIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">
            No public link generated yet
          </p>
          <Button onClick={handleGenerateLink} variant="primary">
            <LinkIcon className="w-4 h-4 mr-2" />
            Generate ICS Link
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ICS Link URL
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={generatedLink}
                readOnly
                className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm text-gray-700 font-mono"
              />
              <Button
                onClick={handleCopyLink}
                variant={copied ? 'primary' : 'outline'}
                size="sm"
              >
                {copied ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              How to subscribe
            </h4>
            <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
              <li><strong>iOS Calendar:</strong> Settings → Calendar → Accounts → Add Account → Other → Add Subscribed Calendar</li>
              <li><strong>Google Calendar:</strong> Settings → Add calendar → From URL</li>
              <li><strong>Outlook:</strong> File → Account Settings → Internet Calendars → New</li>
            </ul>
          </div>

          <div className="flex justify-center">
            <Button onClick={handleGenerateLink} variant="outline" size="sm">
              Regenerate Link
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
