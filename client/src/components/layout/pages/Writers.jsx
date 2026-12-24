
import React, { useContext, useEffect, useState } from "react";
import { FaEye, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import { base_url } from "../../../config/config";
import storeContext from "../../../context/storeContext";

const Writers = () => {
  const { store } = useContext(storeContext);

  const [writers, setWriters] = useState([]);
  const [loader, setLoader] = useState(false);
  const [deleteLoader, setDeleteLoader] = useState(null);

  const isAdmin = store?.user?.role === "admin";

  // =========================
  // GET WRITERS API
  // =========================
  const get_writers = async () => {
    try {
      setLoader(true);

      const token = store?.token;

      if (!token) {
        toast.error("Unauthorized! Please login again.");
        return;
      }

      const { data } = await axios.get(`${base_url}/api/writers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setWriters(data.writers || []);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to load writers"
      );
    } finally {
      setLoader(false);
    }
  };

  // =========================
  // DELETE WRITER API
  // =========================
  const delete_writer = async (id) => {
    if (!isAdmin) {
      toast.error("Only admin can delete writers");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this writer?"
    );

    if (!confirmDelete) return;

    try {
      setDeleteLoader(id);

      const { data } = await axios.delete(
        `${base_url}/api/writers/${id}`,
        {
          headers: {
            Authorization: `Bearer ${store?.token}`,
          },
        }
      );

      setWriters((prev) => prev.filter((writer) => writer._id !== id));

      toast.success(data.message || "Writer deleted successfully");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to delete writer"
      );
    } finally {
      setDeleteLoader(null);
    }
  };

  // =========================
  // LOAD WRITERS
  // =========================
  useEffect(() => {
    if (store?.token) {
      get_writers();
    }
  }, [store?.token]);

  return (
    <div className="bg-white rounded-xl shadow-sm">

      {/* HEADER */}
      <div className="flex justify-between items-center p-5 border-gray-200 border-b">
        <h2 className="text-xl font-semibold text-slate-700">
          Writers ({writers.length})
        </h2>

        {isAdmin && (
          <Link
            className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition"
            to="/dashboard/writers/add"
          >
            Add Writers
          </Link>
        )}
      </div>

      {/* LOADER */}
      {loader && (
        <div className="p-4 text-center text-gray-500">
          Loading...
        </div>
      )}

      {/* TABLE */}
      <div className="relative overflow-x-auto p-4">
        <table className="w-full text-sm text-left text-slate-600">

          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-7 py-3">No</th>
              <th className="px-7 py-3">Name</th>
              <th className="px-7 py-3">Category</th>
              <th className="px-7 py-3">Role</th>
              <th className="px-7 py-3">Email</th>
              <th className="px-7 py-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {!loader && writers.length > 0 ? (
              writers.map((r, i) => (
                <tr
                  key={r._id}
                  className="bg-white border-b border-gray-200 hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4">{i + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-700">
                    {r.name}
                  </td>
                  <td className="px-6 py-4">{r.category}</td>
                  <td className="px-6 py-4 capitalize">{r.role}</td>
                  <td className="px-6 py-4">{r.email}</td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">

                      {/* VIEW */}
                      <Link
                        to={`/dashboard/writer/${r._id}`}
                        className="p-2 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 transition inline-block"
                        title="View Writer"
                      >
                        <FaEye />
                      </Link>

                      {/* DELETE */}
                      {isAdmin && (
                        <button
                          onClick={() => delete_writer(r._id)}
                          disabled={deleteLoader === r._id}
                          className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition disabled:opacity-50"
                          title="Delete Writer"
                        >
                          {deleteLoader === r._id ? (
                            <span className="text-xs">...</span>
                          ) : (
                            <FaTrash />
                          )}
                        </button>
                      )}

                    </div>
                  </td>
                </tr>
              ))
            ) : (
              !loader && (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-6 text-gray-500"
                  >
                    No writers found
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Writers;
