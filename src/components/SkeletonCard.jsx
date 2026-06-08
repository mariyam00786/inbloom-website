import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="animate-pulse">
      <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
        <div className="w-full h-full bg-gray-300"></div>
      </div>
      <div className="mt-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
        <div className="h-6 bg-gray-200 rounded w-3/4"></div>
        <div className="flex items-center gap-2">
          <div className="h-4 bg-gray-200 rounded w-20"></div>
          <div className="h-4 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="h-5 bg-gray-200 rounded w-1/2"></div>
      </div>
    </div>
  );
};

export default SkeletonCard;
