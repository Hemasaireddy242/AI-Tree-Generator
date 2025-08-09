import React, { useState, useCallback } from 'react';
import Tree from 'react-d3-tree';
import { useSelector, useDispatch } from 'react-redux';
import { selectRoadmapData, setRoadmapData } from './roadmapSlice';
import axios from 'axios';

const renderCustomNode = ({ nodeDatum, toggleNode, onNodeClick }) => (
  <g>
    <circle
      r={18}
      fill="#4a90e2"
      stroke="#2c3e50"
      strokeWidth={2}
      style={{ cursor: 'pointer', filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.15))' }}
      onClick={() => {
        toggleNode();
        onNodeClick(nodeDatum);
      }}
    />
    <text
      fill="#2c3e50"
      strokeWidth="0.5"
      fontWeight="600"
      x="25"
      y="6"
      style={{ userSelect: 'none', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}
    >
      {nodeDatum.name}
    </text>
  </g>
);

function App() {
  const roadmapData = useSelector(selectRoadmapData);
  const dispatch = useDispatch();
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const treeContainerRef = useCallback((node) => {
    if (node !== null) {
      const { width, height } = node.getBoundingClientRect();
      setDimensions({ width, height });
      setTranslate({ x: width / 2, y: height / 6 });
    }
  }, []);

  const handleNodeClick = (nodeDatum) => {
    setSelectedNode(nodeDatum);
  };

  const sendTextToBackend = async () => {
    if (!inputText.trim()) return alert('Please enter some text to generate roadmap.');

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/generate-text', { prompt: inputText });
      if (response.data && response.data.structure) {
        dispatch(setRoadmapData(response.data.structure));
        setSelectedNode(null);
      } else {
        alert('Failed to generate roadmap: No structure found in response.');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to send text or generate roadmap.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        backgroundColor: '#f9fafb',
        color: '#34495e',
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: '1rem 2rem',
          backgroundColor: '#2c3e50',
          color: 'white',
          fontWeight: '700',
          fontSize: '1.5rem',
          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
          userSelect: 'none',
        }}
      >
        Generate Roadmap
      </header>

      {/* Input & Main Content */}
      <div style={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
        {/* Left Panel: Input + Tree */}
        <div
          style={{
            flex: 3,
            display: 'flex',
            flexDirection: 'column',
            padding: '1rem 2rem',
            borderRight: '1px solid #dfe6e9',
            backgroundColor: 'white',
          }}
        >
          {/* Input box + button */}
          <div
            style={{
              display: 'flex',
              gap: '1rem',
              marginBottom: '1rem',
              alignItems: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              padding: '1rem',
              borderRadius: '8px',
              backgroundColor: '#ecf0f1',
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text to generate roadmap"
              style={{
                flexGrow: 1,
                padding: '0.7rem 1rem',
                fontSize: '1rem',
                borderRadius: '6px',
                border: '1px solid #bdc3c7',
                outline: 'none',
                transition: 'border-color 0.3s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#4a90e2')}
              onBlur={(e) => (e.target.style.borderColor = '#bdc3c7')}
              disabled={loading}
            />
            <button
              onClick={sendTextToBackend}
              disabled={loading}
              style={{
                backgroundColor: loading ? '#7f8c8d' : '#27ae60',
                color: 'white',
                padding: '0.7rem 1.5rem',
                fontWeight: '600',
                fontSize: '1rem',
                borderRadius: '6px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 8px rgba(39, 174, 96, 0.4)',
                transition: 'background-color 0.3s',
              }}
            >
              {loading ? 'Generating...' : 'Generate Roadmap'}
            </button>
            <input
              type="file"
              accept=".pdf"
              style={{ display: 'none' }}
              id="pdf-upload"
            />
            <button
              onClick={() => document.getElementById('pdf-upload').click()}
              disabled={loading}
              style={{
                backgroundColor: loading ? '#7f8c8d' : '#3498db',
                color: 'white',
                padding: '0.7rem 1.5rem',
                fontWeight: '600',
                fontSize: '1rem',
                borderRadius: '6px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 8px rgba(52, 152, 219, 0.4)',
                transition: 'background-color 0.3s',
                marginLeft: '1rem',
              }}
            >
              {loading ? 'Processing...' : 'Upload PDF'}
            </button>
           
          </div>

          {/* Tree container */}
          <div
            ref={treeContainerRef}
            style={{
              flexGrow: 1,
              overflow: 'auto',
              border: '1px solid #dfe6e9',
              borderRadius: '8px',
              backgroundColor: '#ffffff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              position: 'relative',
            }}
          >
            {roadmapData ? (
              dimensions && (
                <Tree
                  data={roadmapData}
                  dimensions={dimensions}
                  translate={translate}
                  orientation="vertical"
                  zoomable
                  draggable
                  collapsible
                  nodeSize={{ x: 200, y: 150 }}
                  separation={{ siblings: 1.3, nonSiblings: 1.5 }}
                  pathFunc="step"
                  transitionDuration={500}
                  onNodeClick={handleNodeClick}
                  renderCustomNodeElement={(rd3tProps) =>
                    renderCustomNode({ ...rd3tProps, onNodeClick: handleNodeClick })
                  }
                />
              )
            ) : (
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: '#95a5a6',
                  fontStyle: 'italic',
                  userSelect: 'none',
                }}
              >
                Enter text and click 'Generate Roadmap' to see the tree.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Node details sidebar */}
        <aside
          style={{
            flex: 1,
            padding: '2rem',
            backgroundColor: '#f7f9fa',
            borderLeft: '1px solid #dfe6e9',
            boxShadow: '-2px 0 8px rgba(0,0,0,0.03)',
            overflowY: 'auto',
            minWidth: '320px',
          }}
        >
          {selectedNode ? (
            <>
              <h2 style={{ marginTop: 0, color: '#2c3e50' }}>{selectedNode.name}</h2>
              {selectedNode.attributes && Object.keys(selectedNode.attributes).length > 0 ? (
                <ul style={{ paddingLeft: '1rem', color: '#34495e' }}>
                  {Object.entries(selectedNode.attributes).map(([key, value]) => (
                    <li key={key} style={{ marginBottom: '0.5rem' }}>
                      <strong style={{ textTransform: 'capitalize' }}>{key}:</strong> {value}
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ fontStyle: 'italic', color: '#7f8c8d' }}>No attributes available for this node.</p>
              )}
              <button
                onClick={() => setSelectedNode(null)}
                style={{
                  marginTop: '2rem',
                  padding: '0.6rem 1.2rem',
                  backgroundColor: '#e74c3c',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'background-color 0.3s',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#c0392b')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#e74c3c')}
              >
                Close
              </button>
            </>
          ) : (
            <p style={{ color: '#95a5a6', fontStyle: 'italic' }}>Select a node in the tree to see details here.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

export default App;
