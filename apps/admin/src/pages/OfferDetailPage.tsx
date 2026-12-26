import { useEffect } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Divider, List, ListItem, ListItemText, Paper, Stack, Typography } from '@mui/material';
import { Link, useParams } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { analyzeOffer, fetchOffer } from '../features/offers/offersSlice';

export function OfferDetailPage() {
  const { id = '' } = useParams();
  const dispatch = useAppDispatch();
  const { selected: offer, loading, saving, error } = useAppSelector((state) => state.offers);

  useEffect(() => {
    void dispatch(fetchOffer(id));
  }, [dispatch, id]);

  if (loading && !offer) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  if (!offer) return <Stack spacing={2}><Button component={Link} to="/dashboard" sx={{ alignSelf: 'flex-start' }}>← Back to offers</Button><Alert severity="error">{error ?? 'Job offer not found'}</Alert></Stack>;

  const analysis = offer.analysis;
  const analysisSections = analysis ? [
    ['Responsibilities', analysis.responsibilities],
    ['Requirements', analysis.requirements],
    ['Potential risks', analysis.risks],
    ['Recommendations', analysis.recommendations],
  ] as const : [];

  return (
    <Stack spacing={3}>
      <Button component={Link} to="/dashboard" sx={{ alignSelf: 'flex-start' }}>← Back to offers</Button>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
            <Box><Typography variant="h4" sx={{ fontWeight: 800 }}>{offer.position}</Typography><Typography variant="h6" color="text.secondary">{offer.companyName}</Typography></Box>
            <Chip label={offer.status} />
          </Box>
          {offer.sourceUrl && <Typography component="a" href={offer.sourceUrl} target="_blank" rel="noreferrer">Open original job listing</Typography>}
          {(offer.salary || offer.employmentType) && <Typography color="text.secondary">{offer.salary ? `${offer.currency ?? ''} ${offer.salary.toLocaleString()}` : ''}{offer.salary && offer.employmentType ? ' · ' : ''}{offer.employmentType}</Typography>}
          <Divider />
          <Typography variant="h6">Job description</Typography>
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{offer.description}</Typography>
          <Button variant="contained" onClick={() => dispatch(analyzeOffer(offer._id))} disabled={saving} sx={{ alignSelf: 'flex-start' }}>{saving ? 'Analyzing…' : analysis ? 'Run analysis again' : 'Analyze with AI'}</Button>
        </Stack>
      </Paper>
      {analysis && (
        <Stack spacing={2}>
          <Card variant="outlined"><CardContent><Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}><Box sx={{ flexGrow: 1 }}><Typography variant="h5" sx={{ fontWeight: 700 }}>AI review</Typography><Typography color="text.secondary">Use this as a starting point and verify important details with the employer.</Typography></Box><Typography variant="h4" sx={{ fontWeight: 800 }} color="primary.main">{analysis.score}<Typography component="span" variant="body1" color="text.secondary"> / 100</Typography></Typography></Stack><Typography sx={{ mt: 2 }}>{analysis.summary}</Typography></CardContent></Card>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ flexWrap: 'wrap' }}>
            {analysisSections.map(([title, items]) => (
              <Card key={title} variant="outlined" sx={{ flex: '1 1 45%', minWidth: 280 }}>
                <CardContent><Typography variant="h6" sx={{ fontWeight: 700 }}>{title}</Typography><List dense>{items.length ? items.map((item, index) => <ListItem key={`${title}-${index}`} disableGutters><ListItemText primary={item} /></ListItem>) : <ListItem disableGutters><ListItemText primary="None identified from the description." /></ListItem>}</List></CardContent>
              </Card>
            ))}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}
