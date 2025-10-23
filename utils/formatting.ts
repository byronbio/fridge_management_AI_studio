
export const pluralize = (word: string, count: number): string => {
  if (count === 1) {
    return word;
  }
  const lowerWord = word.toLowerCase();
  if (
    lowerWord.endsWith('s') ||
    lowerWord.endsWith('sh') ||
    lowerWord.endsWith('ch') ||
    lowerWord.endsWith('x') ||
    lowerWord.endsWith('z')
  ) {
    return `${word}es`;
  }
  if (lowerWord.endsWith('y') && !['a', 'e', 'i', 'o', 'u'].includes(lowerWord.charAt(lowerWord.length - 2))) {
    return `${word.slice(0, -1)}ies`;
  }
  return `${word}s`;
};

export const getExpirationInfo = (dateString: string | undefined): { text: string; itemClassName: string; tagClassName: string } | null => {
    if (!dateString) return null;

    // Create date objects for today and expiration at local midnight to ensure accurate day difference calculation.
    // Appending 'T00:00:00' makes the browser parse the date string in the local timezone,
    // which is a more robust method than calculating timezone offsets manually.
    const expirationDate = new Date(`${dateString}T00:00:00`);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); 

    // getTime() returns UTC milliseconds, so the difference is timezone-independent.
    const diffTime = expirationDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return {
            text: `已過期 ${Math.abs(diffDays)} 天`,
            itemClassName: 'bg-red-50 hover:bg-red-100 border border-red-200',
            tagClassName: 'bg-red-200 text-red-800'
        };
    }
    if (diffDays === 0) {
        return {
            text: '今天到期',
            itemClassName: 'bg-orange-50 hover:bg-orange-100 border border-orange-200',
            tagClassName: 'bg-orange-500 text-white'
        };
    }
    if (diffDays <= 3) {
        return {
            text: `${diffDays} 天後到期`,
            itemClassName: 'bg-yellow-50 hover:bg-yellow-100 border border-yellow-200',
            tagClassName: 'bg-yellow-200 text-yellow-800'
        };
    }
    return {
      text: `${expirationDate.getMonth() + 1}月${expirationDate.getDate()}日到期`,
      itemClassName: 'bg-white hover:bg-gray-50 border border-gray-200',
      tagClassName: 'bg-gray-200 text-gray-700'
  };
};
