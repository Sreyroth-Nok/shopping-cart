import React from "react";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function Badge({ status }) {
  const style = statusStyles[status.toLowerCase()] || "bg-gray-100 text-gray-800";

  return (
    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${style}`}>
      {status}
    </span>
  );
}
