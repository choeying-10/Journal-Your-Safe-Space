// Frontend/src/components/JournalSpace.jsx
import React, { useState, useEffect } from 'react';

const API_URL = 'https://journal-your-safe-space.onrender.com/api'; 

const JournalSpace = ({ auth }) => {
    const [journals, setJournals] = useState([]);
    const [currentEntry, setCurrentEntry] = useState({ id: null, title: '', content: '' });
    const [loading, setLoading] = useState(true);

    const getAuthHeaders = () => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth.token}`, 
    });

    // FETCH JOURNALS (READ)
    const fetchJournals = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/journals`, { headers: getAuthHeaders() });
            
            if (response.status === 401 || response.status === 403) {
                auth.logout(); 
                return;
            }
            if (!response.ok) throw new Error('Failed to fetch journals');
            
            const data = await response.json();
            setJournals(data);
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJournals();
    }, []); 

    // SAVE JOURNAL (CREATE)
    const handleSave = async () => {
        if (!currentEntry.title || !currentEntry.content) {
            alert('Title and content cannot be empty.');
            return;
        }
        if (currentEntry.id !== null) return; 

        try {
            const response = await fetch(`${API_URL}/journals`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ title: currentEntry.title, content: currentEntry.content }),
            });

            if (!response.ok) throw new Error('Failed to save journal');

            const newEntry = await response.json();
            setJournals([newEntry, ...journals]); 
            setCurrentEntry({ id: null, title: '', content: '' }); 

        } catch (error) {
            console.error('Save error:', error);
            alert('Error saving journal.');
        }
    };

    // DELETE JOURNAL
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this journal?')) return;

        try {
            const response = await fetch(`${API_URL}/journals/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            });

            if (response.status !== 204) throw new Error('Failed to delete journal');

            setJournals(journals.filter(j => j.id !== id));

            if (currentEntry.id === id) {
                setCurrentEntry({ id: null, title: '', content: '' });
            }

        } catch (error) {
            console.error('Delete error:', error);
            alert('Error deleting journal.');
        }
    };

    const handleSelectJournal = (journal) => {
        setCurrentEntry(journal);
    };

    const startNewEntry = () => {
        setCurrentEntry({ id: null, title: '', content: '' });
    };


    return (
        <div className="journal-page">
            <header className="header">
                <div className="header-left">
                    <span className="logo"><img src="icon2.png"></img></span>
                    <span className="title-text">Your Safe Space</span>
                     
                    
                </div>
                <button onClick={auth.logout} className="logout-button">Logout</button>
            </header>

            <main className="journal-main">
                <aside className="past-journals-segment">
                    <button className="new-entry-button" onClick={startNewEntry}>
                    New Entry
                    </button>
                    <h3>Past Journals ({journals.length})</h3>
                    {loading ? (
                        <p>Loading journals...</p>
                    ) : (
                        <ul className="journal-list">
                            {journals.map(journal => (
                                <li 
                                    key={journal.id} 
                                    className={`journal-item ${currentEntry.id === journal.id ? 'active' : ''}`}
                                    onClick={() => handleSelectJournal(journal)}
                                >
                                    {journal.title}
                                    <small>{new Date(journal.created_at).toLocaleDateString()}</small>
                                </li>
                            ))}
                        </ul>
                    )}
                </aside>

                <section className="writing-segment">
                    <input
                        type="text"
                        placeholder="Title your entry..."
                        className="entry-title"
                        value={currentEntry.title}
                        onChange={(e) => setCurrentEntry({ ...currentEntry, title: e.target.value })}
                        disabled={currentEntry.id !== null}
                    />
                    <textarea
                        placeholder="Write your thoughts here..."
                        className="entry-content"
                        value={currentEntry.content}
                        onChange={(e) => setCurrentEntry({ ...currentEntry, content: e.target.value })}
                        disabled={currentEntry.id !== null}
                    />
                    
                    <div className="button-group">
                        {currentEntry.id === null ? (
                            <button className="save-button" onClick={handleSave}>
                                Add/Save Journal
                            </button>
                        ) : (
                            <button className="delete-button" onClick={() => handleDelete(currentEntry.id)}>
                                Delete Journal
                            </button>
                        )}
                    </div>
                </section>
            </main>

            <footer className="footer">
                <p style={{ margin: 0 }}>Developer: Tenzin Choeying &copy; {new Date().getFullYear()}</p>
            </footer>
        </div>
    );
};

export default JournalSpace;