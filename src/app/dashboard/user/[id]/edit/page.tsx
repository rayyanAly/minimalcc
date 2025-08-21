'use client';

import { use } from 'react';
import type { IUserItem } from 'src/types/user';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { getUserDetails } from 'src/redux/actions/AccountActions';
import { AppDispatch } from 'src/redux/store';

import { UserEditView } from 'src/sections/user/view';

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params); // ✅ unwrap the Promise here
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (id) {
      dispatch(getUserDetails(id));
    }
  }, [dispatch, id]);

  return <UserEditView id={id} />;
}
