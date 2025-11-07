import { useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';
import { useEffect, useState } from 'react';
import { CONTRACTPACKAGEID } from '../configs/constants'; // ✅ make sure this line exists

const MyNFTs = () => {
  const suiClient = useSuiClient();
  const account = useCurrentAccount();
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNFTs = async () => {
    if (!account) return;
    setLoading(true);
    try {
      const objects = await suiClient.getOwnedObjects({
        owner: account.address,
        // 👇 this is the correct way to filter NFTs you minted from your package
        filter: { Package: CONTRACTPACKAGEID },
        options: { showContent: true },
      });
      setNfts(objects.data || []);
    } catch (e) {
      console.error('Error fetching NFTs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNFTs();
  }, [account]);

  if (!account) return <p>Connect your wallet to view NFTs.</p>;
  if (loading) return <p>Loading your NFTs...</p>;

  return (
    <div style={{ marginTop: '2rem' }}>
      <h2>My NFTs</h2>
      <button
        onClick={fetchNFTs}
        style={{
          marginBottom: '1rem',
          padding: '0.5rem 1rem',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
        }}
        disabled={loading}
      >
        {loading ? 'Refreshing...' : 'Refresh NFTs'}
      </button>

      {nfts.length === 0 ? (
        <p>You don’t own any NFTs yet.</p>
      ) : (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            justifyContent: 'center',
          }}
        >
          {nfts.map((nft, index) => {
            const content = nft.data?.content?.fields;
            return (
              <div
                key={index}
                style={{
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  padding: '1rem',
                  width: '200px',
                  textAlign: 'center',
                  backgroundColor: '#fafafa',
                }}
              >
                {content?.url && (
                  <img
                    src={content.url}
                    alt={content.name || 'NFT'}
                    style={{ width: '100%', borderRadius: '8px' }}
                  />
                )}
                <h3>{content?.name || 'Unnamed NFT'}</h3>
                <p style={{ fontSize: '0.9em', color: '#666' }}>
                  {content?.description || ''}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyNFTs;
