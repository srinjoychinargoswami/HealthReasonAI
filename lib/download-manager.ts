// lib/download-manager.ts - Handle file downloads to user device

export class DownloadManager {
  /**
   * Trigger browser download
   */
  static downloadFile(
    content: string,
    fileName: string,
    mimeType: string = 'text/plain'
  ): void {
    try {
      console.log('[HealthReason] Preparing download:', fileName);

      // Create blob from content (all in-browser)
      const blob = new Blob([content], { type: mimeType });

      // Create object URL (all in-browser, no server)
      const url = URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;

      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Cleanup URL object
      URL.revokeObjectURL(url);

      console.log('[HealthReason] Download complete:', fileName);
    } catch (error) {
      console.error('[HealthReason] Download error:', error);
      throw new Error('Failed to download file');
    }
  }

  /**
   * Download multiple files (creates separate downloads)
   */
  static async downloadMultipleFiles(
    documents: Array<{
      content: string;
      fileName: string;
      mimeType?: string;
    }>
  ): Promise<void> {
    try {
      console.log('[HealthReason] Downloading', documents.length, 'files');

      for (const doc of documents) {
        // Add slight delay between downloads
        await new Promise(resolve => setTimeout(resolve, 100));
        this.downloadFile(doc.content, doc.fileName, doc.mimeType);
      }

      console.log('[HealthReason] All downloads complete');
    } catch (error) {
      console.error('[HealthReason] Batch download error:', error);
      throw error;
    }
  }

  /**
   * Download blob file (PDF, DOCX, etc.)
   */
  static async downloadBlob(
    blob: Blob,
    fileName: string
  ): Promise<void> {
    try {
      console.log('[HealthReason] Preparing blob download:', fileName);

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);

      console.log('[HealthReason] Blob download complete:', fileName);
    } catch (error) {
      console.error('[HealthReason] Blob download error:', error);
      throw new Error('Failed to download file');
    }
  }

  /**
   * Copy content to clipboard instead of download
   */
  static copyToClipboard(content: string): boolean {
    try {
      navigator.clipboard.writeText(content);
      console.log('[HealthReason] Content copied to clipboard');
      return true;
    } catch (error) {
      console.error('[HealthReason] Clipboard copy error:', error);
      return false;
    }
  }

  /**
   * Preview content before download
   */
  static openPreview(content: string, title: string): void {
    const previewWindow = window.open('', '_blank');
    if (previewWindow) {
      previewWindow.document.write(`
        <html>
          <head>
            <title>${title}</title>
            <style>
              body { font-family: 'Monaco', 'Courier New', monospace; margin: 20px; background: #f5f5f5; }
              pre { background: #ffffff; padding: 20px; overflow-x: auto; border: 1px solid #e0e0e0; border-radius: 8px; line-height: 1.6; }
              h1 { color: #333; }
              .controls { margin-bottom: 20px; }
              button { padding: 10px 16px; margin-right: 8px; cursor: pointer; border: none; border-radius: 6px; background: #6B73FF; color: white; font-size: 14px; }
              button:hover { background: #5a62e6; }
            </style>
          </head>
          <body>
            <h1>${title}</h1>
            <div class="controls">
              <button onclick="window.print()">🖨️ Print</button>
              <button onclick="copyText()">📋 Copy</button>
              <button onclick="window.close()">❌ Close</button>
            </div>
            <pre>${content}</pre>
            <script>
              function copyText() {
                const text = document.querySelector('pre').innerText;
                navigator.clipboard.writeText(text).then(() => {
                  alert('Copied to clipboard!');
                }).catch(() => {
                  alert('Failed to copy');
                });
              }
            </script>
          </body>
        </html>
      `);
      previewWindow.document.close();
    }
  }
}
