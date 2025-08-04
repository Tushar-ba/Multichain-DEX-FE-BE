import { createPublicClient, formatUnits, hexToBigInt, http } from "viem";
import { polygonAmoy } from "viem/chains";

export const client = createPublicClient({
  chain: polygonAmoy,
  transport: http(),
});

const getZero = (decimal) => {
  return ""?.padEnd(decimal, "0");
};

export const convertToDecimal = (value = "", decimal) => {
  const strValue = value?.toString();
  if (strValue?.includes(".")) {
    const strarr = strValue.split(".");
    let resStr = `${strarr[0]}${strarr[1]}${getZero(
      +decimal - +strarr[1].length
    )}`;
    return resStr;
  } else {
    let resStr = `${value}${getZero(+decimal)}`;
    return resStr;
  }
};
export const convertToDecimalString = (value = "", decimal) => {
  const strValue = value.toString();
  const integerPart = strValue.slice(0, -decimal);
  const fractionalPart = strValue.slice(-decimal);

  // Remove trailing zeroes from fractional part
  const cleanedFractionalPart = fractionalPart.replace(/0+$/, "");

  if (cleanedFractionalPart.length > 0) {
    return `${integerPart}.${cleanedFractionalPart}`;
  } else {
    return integerPart;
  }
};

export function formatNumber(number) {
  if (!number) {
    return 0;
  }
  return number?.toLocaleString("en-US", {
    maximumFractionDigits: 2,
    notation: "compact",
    compactDisplay: "short",
  });
}

export function formatDate(number) {
  const date = new Date(number);
  return date?.toDateString();
}

export function formatDateone(date) {
  const newdate = new Date(date);
  // Extract day, month, and year from the Date object
  const day = newdate.getDate();
  const month = newdate.getMonth() + 1; // Months are zero-indexed, so add 1
  const year = newdate.getFullYear();

  // Format the date as "day/month/year"
  return `${day}/${month}/${year}`;
}

export function calculateAmount(whole, percentage) {
  return ((percentage / 100) * whole).toLocaleString("en", {
    maximumFractionDigits: 18,
  });
}

export function perValue(val) {
  if (typeof val !== "number" || isNaN(val) || !isFinite(val)) {
    val = 0; // Default invalid value to 0
  }

  const v = val < 0 ? 1 : 2;

  switch (v) {
    case 1:
      return (
        <div className="redText justify-content-start">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="down"
          >
            <path
              d="M10.6979 16.2453L6.31787 9.75247C5.58184 8.66118 6.2058 7 7.35185 7L16.6482 7C17.7942 7 18.4182 8.66243 17.6821 9.75247L13.3021 16.2453C12.623 17.2516 11.377 17.2516 10.6979 16.2453Z"
              fill="currentColor"
            ></path>
          </svg>
          {Math.abs(val || 0).toFixed(2)} %
        </div>
      );
    case 2:
      return (
        <div className="greenText justify-content-start">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-label="up"
          >
            <path
              d="M13.3021 7.7547L17.6821 14.2475C18.4182 15.3388 17.7942 17 16.6482 17L7.3518 17C6.2058 17 5.5818 15.3376 6.3179 14.2475L10.6979 7.7547C11.377 6.7484 12.623 6.7484 13.3021 7.7547Z"
              fill="currentColor"
            ></path>
          </svg>
          {Math.abs(val || 0).toFixed(2)} %
        </div>
      );
    default:
      return null;
  }
}

export function decodeHexData(hexString, types) {
  // Remove the "0x" prefix
  let data = hexString.startsWith("0x") ? hexString.slice(2) : hexString;
  let results = [];

  // Each chunk is 64 hex characters (32 bytes)
  for (let i = 0; i < types.length; i++) {
    const chunk = "0x" + data.slice(i * 64, (i + 1) * 64);
    if (types[i] === "uint256") {
      results.push(hexToBigInt(chunk));
    } else if (types[i] === "address") {
      // Get the last 20 bytes (40 hex characters) for the address
      results.push("0x" + chunk.slice(26));
    } else {
      results.push(chunk); // Fallback for other types
    }
  }

  return results;
}

export function timeAgo(date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now - new Date(date)) / 1000); // Difference in seconds

  const seconds = diffInSeconds;
  const minutes = Math.floor(diffInSeconds / 60);
  const hours = Math.floor(diffInSeconds / 3600);
  const days = Math.floor(diffInSeconds / 86400);
  const months = Math.floor(diffInSeconds / 2592000); // Approx 30 days
  const years = Math.floor(diffInSeconds / 31536000); // Approx 365 days

  if (years > 0) {
    return years === 1 ? "1 year ago" : `${years} years ago`;
  } else if (months > 0) {
    return months === 1 ? "1 month ago" : `${months} months ago`;
  } else if (days > 0) {
    return days === 1 ? "1 day ago" : `${days} days ago`;
  } else if (hours > 0) {
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  } else if (minutes > 0) {
    return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  } else if (seconds > 0) {
    return seconds === 1 ? "1 second ago" : `${seconds} seconds ago`;
  } else {
    return "Just now"; // In case the time difference is too small
  }
}

export function formatValue(value) {
  if (!value) return 0;
  // If the value is greater than 1 and is an integer, return it as an integer
  if (value >= 1 && value % 1 === 0) {
    return value.toString(); // Return as integer (no decimals)
  }
  // Otherwise, format the number with either 2 or 4 decimal places
  if (value > 1) {
    return value.toFixed(2); // Format with 2 decimal places
  } else {
    return value.toFixed(4); // Format with 4 decimal places
  }
}

export function separateByDate(transactions) {
  const today = new Date();
  const todayStart = new Date(today.setHours(0, 0, 0, 0)); // Start of today (midnight)
  const thisWeekStart = new Date(
    today.setDate(today.getDate() - today.getDay())
  ); // Start of this week (Sunday)
  const thisYearStart = new Date(today.setMonth(0, 1)); // Start of this year (January 1st)

  const todayArray = [];
  const thisWeek = [];
  const thisYear = [];

  transactions.forEach((transaction) => {
    const createdAt = new Date(transaction.createdAt);

    // If the transaction is today
    if (createdAt >= todayStart) {
      todayArray.push(transaction);
    }
    // If the transaction is within this week but not today (ensure it's not duplicated)
    else if (createdAt >= thisWeekStart) {
      thisWeek.push(transaction);
    }
    // If the transaction is within this year but not in this week (ensure it's not duplicated)
    else if (createdAt >= thisYearStart) {
      thisYear.push(transaction);
    }
  });

  return { todayArray, thisWeek, thisYear };
}

export function debounce(func, delay) {
  let timeout;

  return function (...args) {
    // Clear the previous timeout if there's one
    clearTimeout(timeout);

    // Set a new timeout
    timeout = setTimeout(() => {
      func(...args); // Call the original function with the arguments
    }, delay);
  };
}

export function formatAddress(address) {
  return address
    ? address?.slice(0, 4) + "..." + address?.slice(-4)
    : "0x000...000";
}

export const getShareofPool = (totalSupply, balance) => {
  return (balance / totalSupply) * 100;
};

export const calculateWithdrawAmount = (totalAmount, inputValue) => {
  return (totalAmount * (inputValue / 100)).toFixed(18);
};

export const calculateWithdrawPoolAmount = (balanceData, inputValue) => {
  return balanceData ? formatUnits(balanceData, 18) * (inputValue / 100) : 0;
};

export function calculateTokenPositions(
  totalSupply,
  yourBalance,
  reserve0,
  reserve1
) {
  const yourPercentageShare = yourBalance / totalSupply;
  const tokenOnePosition = reserve0 * yourPercentageShare;

  const tokenTwoPosition = reserve1 * yourPercentageShare;

  return {
    tokenOnePosition,
    tokenTwoPosition,
  };
}

export const copyClip = (text) => {
  navigator?.clipboard?.writeText(text);
};

export function getCurrentTime(date) {
  // Get the hours and minutes
  let hours = date.getHours();
  let minutes = date.getMinutes();

  // Format minutes to always be two digits
  minutes = minutes < 10 ? "0" + minutes : minutes;

  // Determine AM or PM
  let period = hours >= 12 ? "PM" : "AM";

  // Convert hours to 12-hour format
  hours = hours % 12;
  hours = hours ? hours : 12; // The hour '0' should be '12'

  // Combine hours, minutes, and period (AM/PM)
  return `${hours}:${minutes} ${period}`;
}

export function formatDateWithTime(date) {
  const newDate = new Date(date);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const day = newDate.getDate();
  const month = months[newDate.getMonth()];
  const year = newDate.getFullYear();

  let hours = newDate.getHours();
  const minutes = newDate.getMinutes();

  // Format minutes with leading zero if needed
  const formattedMinutes = minutes < 10 ? "0" + minutes : minutes;

  // Determine AM/PM
  const period = hours >= 12 ? "PM" : "AM";

  // Convert hours to 12-hour format
  hours = hours % 12;
  hours = hours ? hours : 12; // The hour '0' should be '12'

  // Combine everything into the final string
  return `${month} ${day}, ${year} ${hours}:${formattedMinutes} ${period}`;
}

// Example usage:
export const calculatePer = (a, b) => {
  return ((a - b) / b) * 100;
};

export const deadline = Date.now() + 30 * 60 * 1000;
export function roundToFourNonZeroDecimalPlaces(num) {
  // Ensure the number is positive
  if (num) {
    // Convert the number to a string
    let str = num?.toString();

    // Find the first four non-zero digits
    let decimalIndex = str?.indexOf(".");
    if (decimalIndex !== -1) {
      let decimals = str?.slice(decimalIndex + 1); // Get the part after the decimal point

      let zeroDigits = 0;
      for (let digit of decimals) {
        if (digit === "0") {
          zeroDigits += 1;
        }
      }

      // Rebuild the number with the first four non-zero decimal digits
      return num?.split(".")[0] + "." + decimals?.slice(0, zeroDigits + 2);
    } else {
      return num; // Return the number as it is if there is no decimal part
    }
  } else {
    return 0;
  }
}

export const valueFormat = (num) => {
  if (Number(num) < 1) {
    return roundToFourNonZeroDecimalPlaces(num.toString());
  } else {
    return formatNumber(num);
  }
};
