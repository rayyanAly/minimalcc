import { Box, Stack } from '@mui/material';
import GeneralInfoForm from './GeneralInfoForm';
import EcommerceForm from './EcommerceForm';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from 'src/redux/store';
import { useEffect } from 'react';
import { getCategoryDetails, listCategories } from 'src/redux/actions/CategoryActions';
import ImagesForm from './ImagesForm';
import SpecsForm from './SpecsForm';
import SeoForm from './SeoForm';
import { getProductDetailsById } from 'src/redux/actions/ProductActions';
import VariationForm from './VariationForm';
import AccessDenied from 'src/components/AccessDenied';

type Props = {
  id?: string;
};
export const ProductNewEditForm = ({ id }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const userLogin = useSelector((state: any) => state.userLogin);

  const { userInfo } = userLogin;
  useEffect(() => {
    dispatch(listCategories({ parentCategory: true })); // Refresh the list
    if (id) {
      dispatch(getProductDetailsById(id));
    }
  }, []);

  return (

    <>
      {!userInfo?.permissions?.products?.create ? <AccessDenied /> : <>
        <Stack spacing={4}>
          <GeneralInfoForm edit={id ? true : false} />
          <EcommerceForm edit={id ? true : false} />
          <ImagesForm edit={id ? true : false} />
          <SpecsForm edit={id ? true : false} />
          <SeoForm edit={id ? true : false} />
          <VariationForm edit={id ? true : false} />
        </Stack>
      </>}

    </>

  );
};
