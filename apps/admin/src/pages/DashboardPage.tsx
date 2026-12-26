import { useEffect } from 'react';
import { Alert, Box, Button, Card, CardActionArea, CardContent, Chip, CircularProgress, Grid, IconButton, Stack, Typography } from '@mui/material';
import { DeleteOutlined } from '@mui/icons-material';
import { Add as AddIcon } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import type { JobOffer } from '@job-offer-ai/shared';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { deleteOffer, fetchOffers } from '../features/offers/offersSlice';

function statusColor(status: JobOffer['status']): 'default' | 'info' | 'success' | 'error' {
  if (status === 'completed') return 'success';
  if (status === 'failed') return 'error';
  if (status === 'analyzing') return 'info';
  return 'default';
}

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((state) => state.offers);

  useEffect(() => {
    void dispatch(fetchOffers());
  }, [dispatch]);

  const completed = items.filter((offer) => offer.analysis);
  const averageScore = completed.length
    ? Math.round(completed.reduce((total, offer) => total + (offer.analysis?.score ?? 0), 0) / completed.length)
    : null;

  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Your job offers</Typography>
          <Typography color="text.secondary">Save opportunities and review the details in one place.</Typography>
        </Box>
        <Button component={Link} to="/offers/new" startIcon={<AddIcon />} variant="contained">Add offer</Button>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}><Card variant="outlined"><CardContent><Typography color="text.secondary">Saved offers</Typography><Typography variant="h4" sx={{ fontWeight: 700 }}>{items.length}</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><Card variant="outlined"><CardContent><Typography color="text.secondary">Analyzed</Typography><Typography variant="h4" sx={{ fontWeight: 700 }}>{completed.length}</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><Card variant="outlined"><CardContent><Typography color="text.secondary">Average score</Typography><Typography variant="h4" sx={{ fontWeight: 700 }}>{averageScore === null ? '—' : `${averageScore}/100`}</Typography></CardContent></Card></Grid>
      </Grid>
      {loading && items.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : items.length === 0 ? (
        <Card variant="outlined"><CardContent sx={{ textAlign: 'center', py: 7 }}><Typography variant="h6" gutterBottom>No offers saved yet</Typography><Typography color="text.secondary" sx={{ mb: 2 }}>Add a job description to start tracking an opportunity.</Typography><Button component={Link} to="/offers/new" variant="outlined">Add your first offer</Button></CardContent></Card>
      ) : (
        <Stack spacing={1.5}>
          {items.map((offer) => (
            <Card key={offer._id} variant="outlined">
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <CardActionArea component={Link} to={`/offers/${offer._id}`} sx={{ flexGrow: 1 }}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ minWidth: 0 }}><Typography variant="h6" noWrap>{offer.position}</Typography><Typography color="text.secondary" noWrap>{offer.companyName}</Typography></Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Chip size="small" label={offer.status} color={statusColor(offer.status)} />
                      {offer.analysis && <Chip size="small" variant="outlined" label={`${offer.analysis.score}/100`} />}
                    </Stack>
                  </CardContent>
                </CardActionArea>
                <IconButton aria-label={`Delete ${offer.position}`} onClick={() => {
                  if (window.confirm(`Delete the ${offer.position} offer from ${offer.companyName}?`)) {
                    void dispatch(deleteOffer(offer._id));
                  }
                }} sx={{ mr: 1 }}><DeleteOutlined /></IconButton>
              </Box>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
