
import axios from 'axios';

const API = axios.create({ baseURL: 'http://10.0.2.2:3000', timeout: 10000 });

function buildQuery(q) {
  if (!q) return '';
  if (typeof q === 'string') return q.startsWith('?') ? q : `?${q}`;
  const parts = Object.entries(q).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export default {

  signup: (user) => API.post('/users', user),
  getUserByEmail: (email) => API.get(`/users${buildQuery({ email })}`),


  createPost: (post) => API.post('/posts', post),
  getPosts: (params = '') => API.get(`/posts${buildQuery(params)}`),
  getPost: (id) => API.get(`/posts/${id}`),
  updatePost: (id, data) => API.patch(`/posts/${id}`, data),
  deletePost: (id) => API.delete(`/posts/${id}`),

 
  toggleLike: async (postId, userId) => {
    const res = await API.get(`/posts/${postId}`);
    const post = res.data;
    const likedBy = Array.isArray(post.likedBy) ? post.likedBy.map(String) : [];
    const userIdStr = String(userId);
    const hasLiked = likedBy.includes(userIdStr);
    let newLikedBy;
    if (hasLiked) newLikedBy = likedBy.filter(id => id !== userIdStr);
    else newLikedBy = [...likedBy, userIdStr];
    const newLikes = newLikedBy.length;
    return API.patch(`/posts/${postId}`, { likedBy: newLikedBy, likes: newLikes });
  },

  likePost: async (id) => {
    const res = await API.get(`/posts/${id}`);
    const post = res.data;
    const newCount = (post.likes || 0) + 1;
    return API.patch(`/posts/${id}`, { likes: newCount });
  },


  publishNow: (postId) => {
    const patch = { status: 'published', publishedAt: new Date().toISOString(), publishAt: null, scheduledAt: null };
    return API.patch(`/posts/${postId}`, patch);
  },
  getScheduledPosts: () => API.get('/posts?status=scheduled'),
  getVisiblePosts: async () => {
    const res = await API.get('/posts');
    const all = res.data || [];
    const now = new Date();
    return all.filter(p => {
      if (p.status === 'published') return true;
      if (p.status === 'scheduled') {
        const sched = p.publishAt ? new Date(p.publishAt) : (p.scheduledAt ? new Date(p.scheduledAt) : null);
        return sched ? sched <= now : false;
      }
      return true;
    });
  },
  findDueScheduled: async () => {
    const res = await API.get('/posts?status=scheduled');
    const arr = res.data || [];
    const now = new Date();
    return arr.filter(p => {
      const sched = p.publishAt ? new Date(p.publishAt) : (p.scheduledAt ? new Date(p.scheduledAt) : null);
      return sched && sched <= now;
    });
  }
};
