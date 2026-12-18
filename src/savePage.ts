// A guide can update several JSON files on the same GitHub branch.
// Send the writes in order, even when a previous request fails.
let pending = Promise.resolve();

export function savePage(root: string, page: string, data: unknown) {
  const body = JSON.stringify({ root, page, content: JSON.stringify(data, null, 2) });
  const request = pending.then(async () => {
    const response = await fetch('/api/github/updateFile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    if (!response.ok) throw new Error(`Failed to update ${page}: ${response.status} ${response.statusText}`);
  });
  pending = request.catch(() => {});
  return request;
}
