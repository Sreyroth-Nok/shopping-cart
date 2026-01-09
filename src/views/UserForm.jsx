import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosClient from "../axios-client";
import { useStateContext } from "../contexts/ContextProvider";

function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [errors, setErrors] = useState(null);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext();

  const [user, setUser] = useState({
    id: null,
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  useEffect(() => {
    if (id) {
      setLoading(true);
      axiosClient
        .get(`/users/${id}`)
        .then(({ data }) => {
          setUser(data);
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
        });
    }
  }, [id]);

  const onSubmit = (ev) => {
    ev.preventDefault();

    const request = user.id
      ? axiosClient.put(`/users/${user.id}`, user)
      : axiosClient.post("/users", user);

    request
      .then(() => {
        setNotification(user.id ? "User was successfully updated" : "User was successfully created");
        navigate("/users");
      })
      .catch((err) => {
        const response = err.response;
        if (response && response.status === 422) {
          setErrors(response.data.errors);
        }
      });
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h2 className="mb-4">{user.id ? `Update User: ${user.name}` : "Create New User"}</h2>

          <div className="card shadow-sm">
            <div className="card-body">
              {loading && <div className="text-center">Loading...</div>}

              {errors && (
                <div className="alert alert-danger">
                  {Object.keys(errors).map((key) => (
                    <div key={key}>{errors[key][0]}</div>
                  ))}
                </div>
              )}

              {!loading && (
                <form onSubmit={onSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={user.name}
                      onChange={(ev) => setUser({ ...user, name: ev.target.value })}
                      placeholder="Enter name"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={user.email}
                      onChange={(ev) => setUser({ ...user, email: ev.target.value })}
                      placeholder="Enter email"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      className="form-control"
                      onChange={(ev) => setUser({ ...user, password: ev.target.value })}
                      placeholder="Enter password"
                      required={!user.id} // only required when creating
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Confirm Password</label>
                    <input
                      type="password"
                      className="form-control"
                      onChange={(ev) =>
                        setUser({ ...user, password_confirmation: ev.target.value })
                      }
                      placeholder="Confirm password"
                      required={!user.id}
                    />
                  </div>

                  <div className="d-grid">
                    <button type="submit" className="btn btn-primary">
                      {user.id ? "Update" : "Create"} User
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserForm;
