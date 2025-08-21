'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function HomeView() {
  const router = useRouter();

  useEffect(() => {
    // Replace this with your actual authentication check
    const isAuthenticated = checkUserAuthentication();

    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <>
      <h1>Welcome to New dashboard</h1>
    </>
  );
}

// Mock function to check user authentication
function checkUserAuthentication() {
  // Implement your authentication logic here
  // For example, check if a token exists in localStorage or cookies
  // Return true if authenticated, false otherwise
  return true;
}
