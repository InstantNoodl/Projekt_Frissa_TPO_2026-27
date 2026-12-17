
module.exports = {
    apps: [
        {
            name: 'frissa-server',
            script: 'index.js',
            cwd: '/frissa/server',

            instances: 1,
            exec_mode: 'fork',

            autorestart: true,
            watch: false,

            max_memory_restart: '300M',

            env: {
                NODE_ENV: 'production',
                PORT: 5000
            },

            time: true,
            error_file: './logs/error.log',
            out_file: './logs/output.log',
            merge_logs: true
        }
    ]
};
