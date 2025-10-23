// src/entities/meter-management/lib/download-template.ts
import FileSaver from 'file-saver';
import { EXCEL_FILE_TEMPLATE } from './excel-template';

export async function downloadExcelTemplate() {
  const dataBlob = EXCEL_FILE_TEMPLATE;
  const sliceSize = 1024;
  const byteCharacters = window.atob(dataBlob);
  const byteLength = byteCharacters.length;
  const slicesCount = Math.ceil(byteLength / sliceSize);
  const byteArrays = new Array(slicesCount);

  for (let i = 0; i < slicesCount; i++) {
    const begin = i * sliceSize;
    const end = Math.min(begin + sliceSize, byteLength);
    const bytes = new Array(end - begin);
    for (let offset = begin, j = 0; offset < end; offset++, j++) {
      bytes[j] = byteCharacters[offset].charCodeAt(0);
    }
    byteArrays[i] = new Uint8Array(bytes);
  }

  const blob = new Blob(byteArrays, { type: 'application/vnd.ms-excel' });
  FileSaver.saveAs(new Blob([blob]), 'Шаблон-для-данных-контрагентов.xlsx');
}
