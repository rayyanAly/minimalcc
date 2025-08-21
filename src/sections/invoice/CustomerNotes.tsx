import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';

interface CustomerNotesProps {
    notes: string;
    length: number
}

const baseFont = 30;

const CustomerNotes: React.FC<CustomerNotesProps> = ({ notes, length }) => (
    <>


        <Typography variant="h4" sx={{ mb: 0.5, fontSize: baseFont }}>
            Customer Notes : {notes}

            <br />
            <br />

            🎉 Your order has been received: Thank you for shopping at LIFE SMILE. We hope that it's
            exactly what you were looking for. Let us know how you like it.{' '}
        </Typography>
        <Divider sx={{ mt: 2, borderStyle: 'dashed' }} />
        {
            length > 4 && <>
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
                <br />
            </>
        }
        <Box
            sx={{
                py: 3,
                gap: 2,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
            }}
        >

            <br />




            <Stack sx={{ fontSize: 28 }} width={'100%'} >
                <Box
                    width={'full'}
                    display={'flex'}
                    flexDirection={'row'}
                    gap={'10'}
                    fontSize={baseFont}
                    justifyContent={'space-between'}

                >
                    <Box>
                        <h5> Received by : __________________</h5>

                        {/* <br /> */}
                        <h5>   Client Signature : __________________ </h5>

                        {/* <br /> */}
                        <h5>   Date : __________________  </h5>
                        {/* <br /> */}

                        {/* <br /> */}
                    </Box>
                    <Box>
                        <h5> Delivery Agent Name : __________________ </h5>
                        {/* <br /> */}

                        <h5> Delivery Agent Signature : __________________</h5>
                        {/* <br /> */}

                        <h5> Date : __________________</h5>

                        <h5>    Delivery Method : __________________ </h5>

                    </Box>
                </Box>
            </Stack>
        </Box>
    </>
);


export default CustomerNotes; 