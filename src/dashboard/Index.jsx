import React, { useEffect, useState } from 'react';
import axiosClient from "../axios-client";

function App() {
    

 // add 
  const [txtname, setName] = useState('');
  const [txtemail, setEmail] = useState('');
  const [txtpassword, setPassword] = useState('');  
  const [message, setMessage] = useState(''); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axiosClient.post('/adduser', {
        // txtid: id,
        txtname,
        txtemail,
        txtpassword,
      });

      console.log('User added:', response.data);
      setMessage('User added successfully!');
      setName('');
      setEmail('');
      setPassword('');

      
    } catch (error) {
      setMessage('Error: ' + error.message);
    }
  };

  //select 
  const [users, setUsers] = useState([]);        // Holds user data
  const [loading, setLoading] = useState(true);  // Loading state
  const [error, setError] = useState(null);      // Error state

   useEffect(() => {
       fetch('/get-user')
      .then((response) => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  }, []);


  // Delete user
  const handleDelete = async (id) => {
    try {
      await axiosClient.get("/deluser/${id}");
      setUsers(users.filter((user) => user.id !== id));
      setMessage('User deleted successfully');
    } catch (error) {
      setMessage('Failed to delete user');
    }
  };



  if (loading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error}</p>;
  
  return (
    <div>
      <div style={{textAlign:'center'}}>
      <h2>Add User</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Name"e
          value={txtname}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <br />
        <input
          type="email"
          placeholder="Email"
          value={txtemail}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <br />

         <input
          type="password"
          placeholder="Input your password"
          value={txtpassword}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <br />


        <button type="submit">Add User</button>
      </form>
    </div>
  
      <h2 align="center">User List</h2>

      <table border={1} align='center'>
          <tr>
            <td>ID</td>
            <td>Name</td>
            <td>Email</td>
            <td>Action</td>
          </tr>

          {users.map((user) => (
            <tr key={user.id}>
            <td>{user.id}</td>
            <td>{user.name}</td>
            <td>{user.email}</td>
            <td>
             <button onClick={() => handleDelete(user.id)} style={{ marginLeft: '10px' }}>
              Delete
            </button>
            </td>
          </tr>
        ))}


      </table>
      
    </div>
  );
}export default App;