import { Box, Typography } from '@mui/material'
import React from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const category = ['Electronics', 'TVs & Appliances', 'Men', 'Women', 'Baby & Kids', 'Home & Furniture', 'Sports, Books & More', 'Flights', 'Offer Zone'];

const Category = () => {
    return (
        <Box sx={{ paddingY: '18px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderBottom: '1.5px solid #e0e0e0' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '1248px', justifyContent: 'space-between' }}>
                {category.map((item, index) => (
                    <Typography sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500 }} key={index}>
                        {item} <ExpandMoreIcon sx={{ fontSize: '1rem' }} />
                    </Typography>
                ))}
            </Box>
        </Box>
    )
}

export default Category