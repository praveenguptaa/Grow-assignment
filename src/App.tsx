import { useState, useEffect, useRef } from 'react';
import { DataTable, type DataTablePageEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import './App.css';

interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

interface PaginationInfo {
  total: number;
  limit: number;
  offset: number;
  total_pages: number;
  current_page: number;
}

function App() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [rows, setRows] = useState<number>(10);
  const [selectedArtworks, setSelectedArtworks] = useState<Artwork[]>([]);

  const op = useRef<OverlayPanel>(null);
  const [rowIndexInput, setRowIndexInput] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`https://api.artic.edu/api/v1/artworks?page=${currentPage}&limit=${rows}`)
      .then(response => response.json())
      .then(data => {
        const paginationInfo: PaginationInfo = data.pagination;
        setArtworks(data.data);
        setTotalRecords(paginationInfo.total);
        setLoading(false);
      });
  }, [currentPage, rows]);

  const onPageChange = (event: DataTablePageEvent) => {
    setCurrentPage((event.page ?? 0) + 1);
    setRows(event.rows);
  };

  const handleSelectRowFromInput = () => {
    const index = parseInt(rowIndexInput, 10) - 1;
    if (isNaN(index) || index < 0 || index >= artworks.length) {
      alert(`Please enter a valid row number between 1 and ${artworks.length}.`);
      return;
    }

    const artworkToSelect = artworks[index];
    const isAlreadySelected = selectedArtworks.some(a => a.id === artworkToSelect.id);

    if (artworkToSelect && !isAlreadySelected) {
      setSelectedArtworks([...selectedArtworks, artworkToSelect]);
    }

    setRowIndexInput('');
    op.current?.hide();
  };

  const titleHeader = (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <i
        className="pi pi-chevron-down"
        style={{ cursor: 'pointer' }}
        onClick={(e) => op.current?.toggle(e)}
      />
      <span>Title</span>
    </div>
  );

  return (
    <div className="card">
      <h1>Artworks from The Art Institute of Chicago</h1>
      
      <OverlayPanel ref={op}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.5rem' }}>
          <label htmlFor="rowIndex">Enter Row Number (1-based)</label>
          <InputText
            id="rowIndex"
            value={rowIndexInput}
            onChange={(e) => setRowIndexInput(e.target.value)}
            type="number"
          />
          <Button label="Submit" onClick={handleSelectRowFromInput} />
        </div>
      </OverlayPanel>
      
      <DataTable 
        value={artworks} 
        lazy 
        paginator 
        first={(currentPage - 1) * rows} 
        rows={rows} 
        totalRecords={totalRecords} 
        onPage={onPageChange}
        loading={loading} 
        tableStyle={{ minWidth: '50rem' }}
        selection={selectedArtworks} 
        onSelectionChange={(e) => setSelectedArtworks(e.value as Artwork[])}
        dataKey="id"
        selectionMode="multiple"
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
        <Column field="title" header={titleHeader}></Column>
        <Column field="artist_display" header="Artist"></Column>
        <Column field="place_of_origin" header="Place of Origin"></Column>
        <Column field="inscriptions" header="Inscriptions"></Column>
        <Column field="date_start" header="Start Date"></Column>
        <Column field="date_end" header="End Date"></Column>
      </DataTable>
    </div>
  );
}

export default App;