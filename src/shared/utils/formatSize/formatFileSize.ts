export const formatFileSize = (bytes = 0): string => {
  let result: string;

  if (bytes < 1024) {
    result = bytes + ' Bytes';
  } else if (bytes >= 1024 && bytes < 1048576) {
    result = (bytes / 1024).toFixed(2) + ' KB';
  } else {
    result = (bytes / 1048576).toFixed(2) + ' MB';
  }

  return result;
};
