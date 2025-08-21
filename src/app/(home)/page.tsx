'use client';
import React from 'react';
import { HomeView } from 'src/sections/home/view';
// import { AuthProvider } from 'src/auth/context/jwt';
// import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { redirect } from 'next/navigation';

export default function Page() {
  redirect('/dashboard');
}
